import { useEffect, useRef, useState } from 'react';
import {
  Compass,
  ImagePlus,
  Mail,
  Plus,
  RefreshCw,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import { useIchnaea } from '../state/IchnaeaContext';
import { deleteMedia, loadMedia, saveMedia } from '../lib/storage';
import { formatShortDate, todayDateKey, uid } from '../lib/dates';
import type { FutureItem, PostcardScene } from '../types/ichnaea';
import { PostcardArtwork, PostmarkStamp, WaxSeal } from '../components/Motifs';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function EnvisionView() {
  const { yearData, updateYear, saveStatus, notify } = useIchnaea();
  const [visionUrl, setVisionUrl] = useState<string | null>(null);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [postcardSide, setPostcardSide] = useState<'front' | 'back'>('back');
  const [deleteTarget, setDeleteTarget] = useState<FutureItem | null>(null);
  const [confirmClearBoard, setConfirmClearBoard] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    const id = yearData.visionBoardMediaId;
    if (!id) {
      setVisionUrl(null);
      return;
    }
    void loadMedia(id).then((data) => {
      if (active) setVisionUrl(data);
    });
    return () => {
      active = false;
    };
  }, [yearData.visionBoardMediaId]);

  // Escape closes distraction-free desk
  useEffect(() => {
    if (!activeItemId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItemId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeItemId]);

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Please choose an image file (PNG, JPG, WebP, etc.).');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = String(reader.result);
        const oldId = yearData.visionBoardMediaId;
        const newId = uid('vb');
        await saveMedia(newId, dataUrl);
        if (oldId) await deleteMedia(oldId);
        updateYear((prev) => ({ ...prev, visionBoardMediaId: newId }));
        setVisionUrl(dataUrl);
        notify('Vision board updated and saved.');
      } catch {
        notify('Could not save image. Try a smaller file.');
      }
    };
    reader.readAsDataURL(file);
  };

  const clearVisionBoard = async () => {
    const oldId = yearData.visionBoardMediaId;
    if (oldId) await deleteMedia(oldId);
    updateYear((prev) => ({ ...prev, visionBoardMediaId: undefined }));
    setVisionUrl(null);
    setConfirmClearBoard(false);
    notify('Vision board image removed.');
  };

  const createFutureItem = (kind: 'letter' | 'postcard') => {
    const item: FutureItem = {
      id: uid('fi'),
      kind,
      title: kind === 'letter' ? `Letter to Future Me (${yearData.year})` : `Postcard from December ${yearData.year}`,
      recipient: kind === 'letter' ? 'Future Me' : 'Family & Future Me',
      salutation: kind === 'letter' ? 'Dear Future Me,' : `Greetings from December ${yearData.year}!`,
      body: '',
      signoff: `Past You, ${todayDateKey().slice(0, 4)}`,
      writtenDate: todayDateKey(),
      openDate: `${yearData.year}-12-31`,
      postcardScene: 'dawn',
      sealed: false,
      updatedAt: new Date().toISOString(),
    };
    updateYear((prev) => ({
      ...prev,
      futureItems: [item, ...prev.futureItems],
    }));
    setPostcardSide(kind === 'postcard' ? 'back' : 'front');
    setActiveItemId(item.id);
  };

  const updateActiveItem = (patch: Partial<FutureItem>) => {
    if (!activeItemId) return;
    updateYear((prev) => ({
      ...prev,
      futureItems: prev.futureItems.map((item) =>
        item.id === activeItemId ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item
      ),
    }));
  };

  const confirmDeleteItem = () => {
    if (!deleteTarget) return;
    updateYear((prev) => ({
      ...prev,
      futureItems: prev.futureItems.filter((i) => i.id !== deleteTarget.id),
    }));
    if (activeItemId === deleteTarget.id) setActiveItemId(null);
    setDeleteTarget(null);
    notify('Entry deleted.');
  };

  const activeItem = yearData.futureItems.find((i) => i.id === activeItemId) ?? null;

  return (
    <div>
      <div className="denim-header" style={{ paddingTop: 20, paddingBottom: 20 }}>
        <div>
          <span className="denim-year-badge">{yearData.year} · Envision</span>
          <h1 className="denim-header-title">Vision Board, Letters &amp; Postcards</h1>
          <p className="denim-header-sub">
            Keep your aspirations in view and write from your future self to yourself or the people you love.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="denim-btn" onClick={() => createFutureItem('letter')}>
            <Plus size={14} /> New Letter
          </button>
          <button type="button" className="denim-btn" onClick={() => createFutureItem('postcard')}>
            <Mail size={14} /> New Postcard
          </button>
        </div>
      </div>

      <div className="spread-equal">
        {/* Left: Vision Board */}
        <section className="page-left surface-dots" aria-label="Vision Board">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <div className="eyebrow">Yearly Vision Board</div>
              <h2 className="serif" style={{ margin: '2px 0 0', fontSize: '1.25rem' }}>{yearData.year} in Pictures</h2>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                void handleImageUpload(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: '5px 11px', fontSize: 12.5 }}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={14} /> {visionUrl ? 'Replace' : 'Upload Image'}
              </button>
              {visionUrl && (
                <button
                  type="button"
                  className="icon-btn compact danger"
                  aria-label="Remove vision board image"
                  onClick={() => setConfirmClearBoard(true)}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </div>

          {visionUrl ? (
            <div className="vision-frame">
              <div className="vision-tape tl" aria-hidden="true" />
              <div className="vision-tape tr" aria-hidden="true" />
              <img
                src={visionUrl}
                alt={`Vision board for ${yearData.year}`}
                style={{
                  width: '100%',
                  display: 'block',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--rule)',
                  maxHeight: 460,
                  objectFit: 'contain',
                  background: 'var(--bg-paper)',
                }}
              />
              <input
                className="input"
                style={{ marginTop: 12, fontSize: 13 }}
                value={yearData.visionBoardCaption}
                onChange={(e) =>
                  updateYear((prev) => ({ ...prev, visionBoardCaption: e.target.value }))
                }
                placeholder="Add a short caption or note for your vision board…"
                aria-label="Vision board caption"
              />
            </div>
          ) : (
            <div className="vision-empty">
              <ImagePlus size={30} color="var(--accent-plum)" />
              <h3 className="empty-title">Mount your {yearData.year} vision board</h3>
              <p className="muted" style={{ margin: 0, fontSize: 13.5, maxWidth: 340 }}>
                Upload any collage, moodboard, or photo. It is stored locally in your browser’s IndexedDB so it stays private and survives reloads.
              </p>
              <button type="button" className="btn-plum" onClick={() => fileInputRef.current?.click()}>
                <ImagePlus size={15} /> Choose Image
              </button>
            </div>
          )}
        </section>

        {/* Right: Future Letters & Postcards Collection */}
        <section className="page-right" aria-label="Future Letters and Postcards">
          <div style={{ marginBottom: 14 }}>
            <div className="eyebrow">The Writing Desk</div>
            <h2 className="serif" style={{ margin: '2px 0 0', fontSize: '1.25rem' }}>
              Future Letters &amp; Postcards
            </h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: 13.5 }}>
              Click any piece to open the distraction-free writing sanctuary.
            </p>
          </div>

          {yearData.futureItems.length === 0 ? (
            <div className="empty-state">
              <Mail size={24} color="var(--accent-plum)" />
              <h3 className="empty-title">No letters or postcards yet</h3>
              <p className="muted" style={{ margin: 0, fontSize: 13.5, maxWidth: 340 }}>
                Write from December {yearData.year} about what you’re proud of accomplishing — to yourself or a relative.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button type="button" className="btn-plum" onClick={() => createFutureItem('letter')}>
                  Write a Letter
                </button>
                <button type="button" className="btn-ghost" onClick={() => createFutureItem('postcard')}>
                  Create a Postcard
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {yearData.futureItems.map((item) => (
                <article
                  key={item.id}
                  className="paper-card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, cursor: 'pointer' }}
                  onClick={() => {
                    setPostcardSide('front');
                    setActiveItemId(item.id);
                  }}
                >
                  {item.kind === 'postcard' && (
                    <div style={{ borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--rule)' }}>
                      <PostcardArtwork scene={item.postcardScene} year={yearData.year} themeTitle={yearData.themeTitle} />
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                        <span
                          className="chip"
                          style={{
                            background: item.kind === 'letter' ? 'var(--bg-lilac-soft)' : 'var(--bg-sky-soft)',
                            color: item.kind === 'letter' ? 'var(--accent-plum)' : 'var(--accent-denim)',
                          }}
                        >
                          {item.kind === 'letter' ? 'Letter' : 'Postcard'}
                        </span>
                        {item.sealed && (
                          <span className="chip chip-coral">Sealed</span>
                        )}
                        {item.isSample && <span className="sample-pill">Sample</span>}
                      </div>
                      <h3 className="serif" style={{ margin: '6px 0 2px', fontSize: '1.15rem' }}>{item.title}</h3>
                      <div className="muted" style={{ fontSize: 12.5 }}>
                        To: {item.recipient} · Open {formatShortDate(item.openDate)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {item.kind === 'letter' && <WaxSeal size={36} sealed={item.sealed} />}
                      <button
                        type="button"
                        className="icon-btn compact danger"
                        aria-label={`Delete ${item.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(item);
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="secondary" style={{ margin: 0, fontSize: 13.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {item.body || 'Empty draft — click to start writing…'}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Distraction-Free Writing Desk Overlay */}
      {activeItem && (
        <div className="writing-desk-overlay" role="dialog" aria-modal="true" aria-label={activeItem.title}>
          <div
            style={{
              maxWidth: 780,
              margin: '0 auto 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button type="button" className="btn-ghost" onClick={() => setActiveItemId(null)}>
                <X size={15} /> Close Desk
              </button>
              <span className="mono" style={{ fontSize: 11.5, color: 'var(--accent-sage-text)' }}>
                ● {saveStatus === 'saving' ? 'Saving…' : 'Autosaved'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {activeItem.kind === 'postcard' ? (
                <>
                  <div className="segmented" role="group" aria-label="Postcard artwork scene">
                    {(['dawn', 'dusk', 'meadow'] as PostcardScene[]).map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        aria-pressed={activeItem.postcardScene === sc}
                        onClick={() => updateActiveItem({ postcardScene: sc })}
                        style={{ textTransform: 'capitalize' }}
                      >
                        {sc}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setPostcardSide((s) => (s === 'front' ? 'back' : 'front'))}
                  >
                    <RotateCw size={14} /> {postcardSide === 'front' ? 'Write on Back' : 'View Artwork'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className={activeItem.sealed ? 'btn-danger' : 'btn-plum'}
                  onClick={() => updateActiveItem({ sealed: !activeItem.sealed })}
                >
                  {activeItem.sealed ? 'Unseal Letter' : 'Seal with Wax'}
                </button>
              )}
              <button
                type="button"
                className="icon-btn danger"
                aria-label="Delete this entry"
                onClick={() => setDeleteTarget(activeItem)}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {activeItem.kind === 'letter' ? (
            <article className="letter-sheet">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
                <div style={{ flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <input
                    className="input"
                    style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 500, background: 'transparent', border: 'none', borderBottom: '1px dashed var(--rule-strong)', borderRadius: 0, padding: '2px 0' }}
                    value={activeItem.title}
                    onChange={(e) => updateActiveItem({ title: e.target.value })}
                    aria-label="Letter title"
                  />
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 12.5 }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <span className="eyebrow">To:</span>
                      <input
                        className="input"
                        style={{ padding: '3px 7px', width: 150, fontSize: 12.5 }}
                        value={activeItem.recipient}
                        onChange={(e) => updateActiveItem({ recipient: e.target.value })}
                      />
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <span className="eyebrow">Open:</span>
                      <input
                        type="date"
                        className="input"
                        style={{ padding: '3px 7px', width: 145, fontSize: 12.5 }}
                        value={activeItem.openDate}
                        onChange={(e) => updateActiveItem({ openDate: e.target.value })}
                      />
                    </label>
                  </div>
                </div>
                <span
                  className="mono"
                  style={{
                    fontSize: 11,
                    letterSpacing: '0.08em',
                    padding: '3px 9px',
                    border: '1px solid var(--accent-plum)',
                    color: 'var(--accent-plum)',
                    borderRadius: 'var(--radius-xs)',
                  }}
                >
                  ICHNAEA · {yearData.year} · {activeItem.sealed ? 'SEALED' : 'DRAFT'}
                </span>
              </div>

              <input
                className="input"
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '0 0 8px',
                  fontFamily: 'var(--font-display)',
                  fontStyle: 'italic',
                  fontSize: '1.25rem',
                  color: 'var(--accent-plum)',
                }}
                value={activeItem.salutation}
                onChange={(e) => updateActiveItem({ salutation: e.target.value })}
                placeholder="Dear Future Me,"
                aria-label="Salutation"
              />

              <textarea
                className="letter-editor"
                value={activeItem.body}
                onChange={(e) => updateActiveItem({ body: e.target.value })}
                placeholder="Write as if it is December and the year has already unfolded. What did you build, learn, savor, and overcome?"
                aria-label="Letter body"
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 24, gap: 16, flexWrap: 'wrap' }}>
                <div>
                  <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>Sign-off</div>
                  <input
                    className="letter-signoff-input"
                    value={activeItem.signoff}
                    onChange={(e) => updateActiveItem({ signoff: e.target.value })}
                    aria-label="Sign-off signature"
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="eyebrow">{activeItem.sealed ? 'Sealed' : 'Wax Seal'}</span>
                  <WaxSeal size={50} sealed={activeItem.sealed} />
                </div>
              </div>
            </article>
          ) : (
            <div className="postcard-card">
              {postcardSide === 'front' ? (
                <div>
                  <div style={{ borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--rule)' }}>
                    <PostcardArtwork
                      scene={activeItem.postcardScene}
                      year={yearData.year}
                      themeTitle={yearData.themeTitle}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 4px 0', fontSize: 12, color: 'var(--ink-muted)' }}>
                    <span className="mono">PAR AVION · {activeItem.postcardScene.toUpperCase()} EDITION</span>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() => setPostcardSide('back')}
                    >
                      <RefreshCw size={12} /> Flip to write message
                    </button>
                  </div>
                </div>
              ) : (
                <div className="postcard-back-grid">
                  <div className="postcard-msg-col">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div className="eyebrow" style={{ color: 'var(--accent-plum)' }}>Postcard Message</div>
                      <textarea
                        className="letter-editor"
                        style={{ minHeight: 170, fontSize: '1.05rem', lineHeight: '28px' }}
                        value={activeItem.body}
                        onChange={(e) => updateActiveItem({ body: e.target.value })}
                        placeholder="Write a warm note from the end of the year…"
                        aria-label="Postcard message"
                      />
                    </div>
                    <input
                      className="letter-signoff-input"
                      style={{ fontSize: '1.6rem' }}
                      value={activeItem.signoff}
                      onChange={(e) => updateActiveItem({ signoff: e.target.value })}
                      aria-label="Postcard sign-off"
                    />
                  </div>

                  <div className="postcard-addr-col">
                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
                      <PostmarkStamp year={yearData.year} />
                      <div className="postage-stamp" aria-hidden="true">
                        <Compass size={26} strokeWidth={1.6} />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <label className="field">
                        <span className="eyebrow">Postcard Title</span>
                        <input
                          className="input"
                          style={{ padding: '5px 8px', fontSize: 13 }}
                          value={activeItem.title}
                          onChange={(e) => updateActiveItem({ title: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span className="eyebrow">To</span>
                        <input
                          className="input"
                          style={{ padding: '5px 8px', fontSize: 13 }}
                          value={activeItem.recipient}
                          onChange={(e) => updateActiveItem({ recipient: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span className="eyebrow">Deliver / Open Date</span>
                        <input
                          type="date"
                          className="input"
                          style={{ padding: '5px 8px', fontSize: 13 }}
                          value={activeItem.openDate}
                          onChange={(e) => updateActiveItem({ openDate: e.target.value })}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.kind ?? 'entry'}?`}
        description={deleteTarget ? `Permanently remove "${deleteTarget.title}"?` : ''}
        onConfirm={confirmDeleteItem}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={confirmClearBoard}
        title="Remove vision board image?"
        description="This removes the uploaded vision board image for this year."
        confirmLabel="Remove"
        onConfirm={() => void clearVisionBoard()}
        onCancel={() => setConfirmClearBoard(false)}
      />
    </div>
  );
}

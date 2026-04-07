import { PencilLine, Plus, Save, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import ScreenPreview from '../ScreenPreview/ScreenPreview';
import VideoLibrary from '../VideoLibrary/VideoLibrary';
import './ScreenConfigForm.css';

const DEFAULT_FOOTER =
  'Si su caso no pone en riesgo su vida, su Centro de Salud puede atenderlo más rápido.';

function normalizeMediaItems(screen) {
  if (Array.isArray(screen.mediaItems) && screen.mediaItems.length > 0) {
    return screen.mediaItems.map((item, index) => ({
      id: item.id || `media-${index + 1}`,
      type: item.type || 'image',
      url: item.url || '',
      duration: item.type === 'image' ? item.duration || 8 : undefined,
    }));
  }

  return [
    {
      id: 'media-1',
      type: 'image',
      url: '',
      duration: 8,
    },
  ];
}

export default function ScreenConfigForm({
  screen,
  videos = [],
  areas = [],
  onCancel,
  onSave,
}) {
  const [form, setForm] = useState({
    ...screen,
    plantilla: screen.plantilla || 'sala-espera',
    logoSrc: screen.logoSrc || '/logos/MSP.png',
    footerMensaje: screen.footerMensaje || DEFAULT_FOOTER,
    layoutOptions: {
      showFooter: screen.layoutOptions?.showFooter ?? true,
    },
    mediaItems: normalizeMediaItems(screen),
    configTecnica: {
      ip: screen.configTecnica?.ip || screen.ip || '',
      servidor: screen.configTecnica?.servidor || screen.servidor || '',
      teamViewer: screen.configTecnica?.teamViewer || screen.teamViewer || '',
      version: screen.configTecnica?.version || screen.version || '',
    },
    videoVolumen: screen.videoVolumen ?? '0',
  });

  const [editingName, setEditingName] = useState(false);
  const [videoLibraryOpen, setVideoLibraryOpen] = useState(true);

  const previewMedia = useMemo(() => {
    return form.mediaItems?.[0] || null;
  }, [form.mediaItems]);

  const mediaOptionsByType = useMemo(() => {
    return {
      image: videos.filter((media) => media.type === 'image'),
      video: videos.filter((media) => media.type === 'video'),
    };
  }, [videos]);

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateLayoutOption = (field, value) => {
    setForm((prev) => ({
      ...prev,
      layoutOptions: {
        ...prev.layoutOptions,
        [field]: value,
      },
    }));
  };

  const updateConfigTecnica = (field, value) => {
    setForm((prev) => ({
      ...prev,
      configTecnica: {
        ...prev.configTecnica,
        [field]: value,
      },
    }));
  };

  const addMediaItem = () => {
    setForm((prev) => ({
      ...prev,
      mediaItems: [
        ...prev.mediaItems,
        {
          id: `media-${Date.now()}`,
          type: 'image',
          url: '',
          duration: 8,
        },
      ],
    }));
  };

  const updateMediaItem = (id, field, value) => {
    setForm((prev) => ({
      ...prev,
      mediaItems: prev.mediaItems.map((item) => {
        if (item.id !== id) return item;

        const nextItem = { ...item, [field]: value };

        if (field === 'type') {
          nextItem.url = '';

          if (value === 'video') {
            delete nextItem.duration;
          }

          if (value === 'image') {
            nextItem.duration = 8;
          }
        }

        return nextItem;
      }),
    }));
  };

  const removeMediaItem = (id) => {
    setForm((prev) => {
      if (prev.mediaItems.length <= 1) {
        return prev;
      }

      return {
        ...prev,
        mediaItems: prev.mediaItems.filter((item) => item.id !== id),
      };
    });
  };

  const handleSave = () => {
    if (!form.nombre?.trim()) {
      alert('El nombre de pantalla es obligatorio.');
      return;
    }

    if (!form.slug?.trim()) {
      alert('El slug / alias es obligatorio.');
      return;
    }

    if (!form.tituloPantalla?.trim()) {
      alert('El título visible en TV es obligatorio.');
      return;
    }

    const cleanedMediaItems = form.mediaItems
      .map((item) => ({
        id: item.id,
        type: item.type,
        url: item.url?.trim() || '',
        duration: item.type === 'image' ? Number(item.duration || 8) : undefined,
      }))
      .filter((item) => item.url);

    if (cleanedMediaItems.length === 0) {
      alert('Debe existir al menos un medio con URL válida.');
      return;
    }

    const updatedPantalla = {
      ...screen,
      ...form,
      nombre: form.nombre.trim(),
      slug: form.slug.trim(),
      tituloPantalla: form.tituloPantalla.trim(),
      area: form.area,
      plantilla: form.plantilla || 'sala-espera',
      logoSrc: form.logoSrc?.trim() || '/logos/MSP.png',
      footerMensaje: form.layoutOptions.showFooter
        ? form.footerMensaje?.trim() || DEFAULT_FOOTER
        : '',
      videoVolumen: String(form.videoVolumen ?? '0').trim(),
      layoutOptions: {
        showFooter: !!form.layoutOptions.showFooter,
      },
      mediaItems: cleanedMediaItems,
      configTecnica: {
        ip: form.configTecnica.ip?.trim() || '',
        servidor: form.configTecnica.servidor?.trim() || '',
        teamViewer: form.configTecnica.teamViewer?.trim() || '',
        version: form.configTecnica.version?.trim() || '',
      },
    };

    onSave(updatedPantalla);
  };

  return (
    <section className="screen-config">
      <div className="screen-config__top">
        <div className="screen-config__title-wrap">
          {editingName ? (
            <input
              className="screen-config__title-input"
              value={form.nombre}
              onChange={(e) => updateField('nombre', e.target.value)}
            />
          ) : (
            <h1>{form.nombre}</h1>
          )}

          <button
            type="button"
            className="screen-config__edit-btn"
            onClick={() => setEditingName(!editingName)}
          >
            <PencilLine size={18} />
          </button>
        </div>

        <button
          type="button"
          className="screen-config__back-btn"
          onClick={onCancel}
        >
          Volver al listado
        </button>
      </div>

      <div className="screen-config__layout">
        <div className="screen-config__form-card">
          <div className="screen-config__grid">
            <Field label="Nombre de pantalla">
              <input
                value={form.nombre}
                onChange={(e) => updateField('nombre', e.target.value)}
              />
            </Field>

            <Field label="Slug / alias">
              <input
                value={form.slug}
                onChange={(e) => updateField('slug', e.target.value)}
              />
            </Field>

            <Field label="Título visible en TV">
              <input
                value={form.tituloPantalla}
                onChange={(e) => updateField('tituloPantalla', e.target.value)}
              />
            </Field>

            <Field label="Área">
              <select
                value={form.area}
                onChange={(e) => updateField('area', e.target.value)}
              >
                {areas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Plantilla">
              <select
                value={form.plantilla}
                onChange={(e) => updateField('plantilla', e.target.value)}
              >
                <option value="sala-espera">Sala de espera</option>
                <option value="tiempo-espera">Tiempo de espera</option>
                <option value="turnos">Turnos</option>
                <option value="turnero">Turnero</option>
                <option value="enfermeria">Enfermería</option>
              </select>
            </Field>

            <Field label="Logo">
              <input
                value={form.logoSrc}
                onChange={(e) => updateField('logoSrc', e.target.value)}
              />
            </Field>

            <Field label="Volumen">
              <input
                type="number"
                min="0"
                max="100"
                value={form.videoVolumen}
                onChange={(e) => updateField('videoVolumen', e.target.value)}
              />
            </Field>

            <Field label="Mostrar footer">
              <select
                value={form.layoutOptions.showFooter ? 'si' : 'no'}
                onChange={(e) =>
                  updateLayoutOption('showFooter', e.target.value === 'si')
                }
              >
                <option value="si">Sí</option>
                <option value="no">No</option>
              </select>
            </Field>

            {form.layoutOptions.showFooter && (
              <Field label="Mensaje del footer" full>
                <input
                  value={form.footerMensaje}
                  onChange={(e) => updateField('footerMensaje', e.target.value)}
                />
              </Field>
            )}

            <Field label="IP">
              <input
                value={form.configTecnica.ip}
                onChange={(e) => updateConfigTecnica('ip', e.target.value)}
              />
            </Field>

            <Field label="Servidor">
              <input
                value={form.configTecnica.servidor}
                onChange={(e) => updateConfigTecnica('servidor', e.target.value)}
              />
            </Field>

            <Field label="TeamViewer">
              <input
                value={form.configTecnica.teamViewer}
                onChange={(e) => updateConfigTecnica('teamViewer', e.target.value)}
              />
            </Field>

            <Field label="Versión">
              <input
                value={form.configTecnica.version}
                onChange={(e) => updateConfigTecnica('version', e.target.value)}
              />
            </Field>

            <Field label="Medios" full>
              <div className="screen-config__media-list">
                {form.mediaItems.map((item, index) => (
                  <div key={item.id} className="screen-config__media-item">
                    <div className="screen-config__media-item-grid">
                      <select
                        value={item.type}
                        onChange={(e) =>
                          updateMediaItem(item.id, 'type', e.target.value)
                        }
                      >
                        <option value="image">Imagen</option>
                        <option value="video">Video</option>
                      </select>

                      <select
                        value={item.url}
                        onChange={(e) =>
                          updateMediaItem(item.id, 'url', e.target.value)
                        }
                      >
                        <option value="">Selecciona un medio</option>
                        {mediaOptionsByType[item.type]?.map((media) => (
                          <option key={media.id} value={media.url}>
                            {media.name}
                          </option>
                        ))}
                      </select>

                      {item.type === 'image' ? (
                        <input
                          type="number"
                          min="1"
                          value={item.duration ?? 8}
                          onChange={(e) =>
                            updateMediaItem(item.id, 'duration', e.target.value)
                          }
                          placeholder="Duración"
                        />
                      ) : (
                        <div className="screen-config__media-placeholder">
                          Duración automática
                        </div>
                      )}

                      <button
                        type="button"
                        className="screen-config__media-remove"
                        onClick={() => removeMediaItem(item.id)}
                        disabled={form.mediaItems.length === 1}
                        title={
                          form.mediaItems.length === 1
                            ? 'Debe existir al menos un medio'
                            : 'Eliminar medio'
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {index === 0 && (
                      <small className="screen-config__media-hint">
                        Este será el primer medio visible.
                      </small>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  className="screen-config__media-add"
                  onClick={addMediaItem}
                >
                  <Plus size={16} />
                  Añadir medio
                </button>
              </div>
            </Field>
          </div>

          <div className="screen-config__actions">
            <button
              type="button"
              className="screen-config__action-btn"
              onClick={onCancel}
            >
              <X size={16} />
              Cancelar
            </button>

            <button
              type="button"
              className="screen-config__action-btn"
              onClick={handleSave}
            >
              <Save size={16} />
              Guardar
            </button>
          </div>
        </div>

        <div className="screen-config__side">
          <ScreenPreview
            title={form.tituloPantalla}
            selectedVideo={
              previewMedia?.type === 'video'
                ? { url: previewMedia.url }
                : null
            }
          />

          <VideoLibrary
            videos={videos}
            selectedUrl={previewMedia?.url || ''}
            onSelectVideo={(url) => {
              const firstId = form.mediaItems[0]?.id;
              if (firstId) {
                const selectedMedia = videos.find((media) => media.url === url);

                if (selectedMedia) {
                  updateMediaItem(firstId, 'type', selectedMedia.type);
                  updateMediaItem(firstId, 'url', selectedMedia.url);
                }
              }
            }}
            open={videoLibraryOpen}
            setOpen={setVideoLibraryOpen}
          />
        </div>
      </div>
    </section>
  );
}

function Field({ label, children, full = false }) {
  return (
    <label
      className={`screen-config__field ${
        full ? 'screen-config__field--full' : ''
      }`}
    >
      <span>{label}</span>
      {children}
    </label>
  );
}
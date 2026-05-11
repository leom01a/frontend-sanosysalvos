import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, MapPin } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { useAuth } from '@/auth/useAuth';
import { parseProblemDetails } from '@/lib/parseProblemDetails';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { useUpdatePet } from '../hooks/useMyPets';
import type { PetDto } from '@/types/api';

const schema = z.object({
  name: z.string().min(1, 'Requerido').max(100),
  type: z.enum(['DOG', 'CAT', 'OTHER']),
  age: z.coerce.number().int().min(0),
  description: z.string().max(500).optional(),
});

type FormValues = z.infer<typeof schema>;

interface EditPetModalProps {
  pet: PetDto;
  onClose: () => void;
}

function MapClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function LocationPickerOverlay({
  initial,
  onConfirm,
  onCancel,
}: {
  initial: [number, number];
  onConfirm: (lat: number, lng: number) => void;
  onCancel: () => void;
}) {
  const [pos, setPos] = useState<[number, number]>(initial);

  return (
    <div className="fixed inset-0 z-[3000] flex flex-col">
      <div className="flex items-center justify-between bg-white px-4 py-3 shadow-md">
        <button
          onClick={onCancel}
          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
        >
          Cancelar
        </button>
        <span className="text-sm font-semibold text-carbon">Toca el mapa para elegir ubicación</span>
        <button
          onClick={() => onConfirm(pos[0], pos[1])}
          className="rounded-lg bg-terracota-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-terracota-600"
        >
          Confirmar
        </button>
      </div>
      <div className="flex-1">
        <MapContainer
          center={initial}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          className="cursor-crosshair"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <MapClickHandler onSelect={(lat, lng) => setPos([lat, lng])} />
          <Marker position={pos} />
        </MapContainer>
      </div>
    </div>
  );
}

export function EditPetModal({ pet, onClose }: EditPetModalProps) {
  const { user } = useAuth();
  const [imageUrl, setImageUrl] = useState(pet.imageUrl ?? '');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [coords, setCoords] = useState<[number, number]>([pet.latitude, pet.longitude]);
  const updatePet = useUpdatePet(pet.id);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: pet.name,
      type: pet.type,
      age: pet.age,
      description: pet.description ?? '',
    },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      await updatePet.mutateAsync({
        ...data,
        latitude: coords[0],
        longitude: coords[1],
        imageUrl: imageUrl || undefined,
      });
      toast.success('Mascota actualizada');
      onClose();
    } catch (err) {
      const { detail } = parseProblemDetails(err);
      toast.error(detail);
    }
  };

  return (
    <>
      {pickerOpen && (
        <LocationPickerOverlay
          initial={coords}
          onConfirm={(lat, lng) => {
            setCoords([lat, lng]);
            setPickerOpen(false);
          }}
          onCancel={() => setPickerOpen(false)}
        />
      )}

      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div
          className="w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl"
          style={{ maxHeight: '90vh' }}
        >
          <div className="flex items-center justify-between border-b border-crema-100 px-6 py-4">
            <h2 className="text-lg font-extrabold text-carbon">Editar mascota</h2>
            <button onClick={onClose} aria-label="Cerrar" className="rounded-lg p-1 hover:bg-crema-100">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 p-6">
            <div>
              <label className="label">Nombre</label>
              <input className="input" {...register('name')} />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="label">Tipo</label>
                <select className="input" {...register('type')}>
                  <option value="DOG">🐕 Perro</option>
                  <option value="CAT">🐈 Gato</option>
                  <option value="OTHER">🐾 Otro</option>
                </select>
              </div>
              <div className="w-28">
                <label className="label">Edad (años)</label>
                <input type="number" min={0} className="input" {...register('age')} />
                {errors.age && <p className="mt-1 text-xs text-red-600">{errors.age.message}</p>}
              </div>
            </div>

            <div>
              <label className="label">Descripción</label>
              <textarea className="input resize-none" rows={3} {...register('description')} />
            </div>

            <div>
              <label className="label">Ubicación</label>
              <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2.5">
                <MapPin size={15} className="flex-shrink-0 text-terracota-500" />
                <span className="flex-1 text-sm text-gray-600">
                  {coords[0].toFixed(5)}, {coords[1].toFixed(5)}
                </span>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="rounded-lg bg-terracota-500 px-3 py-1 text-xs font-bold text-white hover:bg-terracota-600"
                >
                  Elegir ubicación
                </button>
              </div>
            </div>

            <div>
              <label className="label">Foto</label>
              <ImageUpload
                bucket="pets"
                ownerId={user?.username ?? 'anon'}
                value={imageUrl}
                onChange={setImageUrl}
                onError={(err) => toast.error(err.message)}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary flex-1">
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting || updatePet.isPending}
                className="btn-primary flex-1"
              >
                {isSubmitting || updatePet.isPending ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : null}
                Guardar
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

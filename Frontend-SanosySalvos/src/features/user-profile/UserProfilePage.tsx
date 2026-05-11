import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { Pencil, UserCircle2, Stethoscope, MapPin } from 'lucide-react';
import { AppFooter } from '@/components/Layout/AppFooter';
import toast from 'react-hot-toast';
import { AppHeader } from '@/components/Layout/AppHeader';
import { useAuth } from '@/auth/useAuth';
import { useMyPets, useMarkFound, useMarkLost } from '@/features/profile/hooks/useMyPets';
import { useMyVet, useCreateVet, useUpdateMyVet } from '@/features/profile/hooks/useMyVet';
import { EditPetModal } from '@/features/profile/components/EditPetModal';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { parseProblemDetails } from '@/lib/parseProblemDetails';
import type { PetDto } from '@/types/api';
import { ROLE_REFUGIO, ROLE_ADMIN } from '@/types/api';

const typeEmoji: Record<string, string> = { DOG: '🐕', CAT: '🐈', OTHER: '🐾' };

const vetSchema = z.object({
  name: z.string().min(2, 'Nombre requerido'),
  address: z.string().min(5, 'Dirección requerida'),
  phone: z.string().min(7, 'Teléfono requerido'),
});
type VetFormValues = z.infer<typeof vetSchema>;

// ─── Location picker overlay ───────────────────────────────────────────────

function MapClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onSelect(e.latlng.lat, e.latlng.lng) });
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

// ─── Vet form (inline on profile) ─────────────────────────────────────────

function VetForm() {
  const { user } = useAuth();
  const { data: vet, isLoading } = useMyVet();
  const { mutateAsync: createVet, isPending: isCreating } = useCreateVet();
  const { mutateAsync: updateVet, isPending: isUpdating } = useUpdateMyVet();

  const isEditing = !!vet;
  const isPending = isCreating || isUpdating;

  const defaultCoords: [number, number] = vet ? [vet.latitude, vet.longitude] : [-33.45, -70.67];
  const [coords, setCoords] = useState<[number, number]>(defaultCoords);
  const [imageUrl, setImageUrl] = useState(vet?.imageUrl ?? '');
  const [pickerOpen, setPickerOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VetFormValues>({
    resolver: zodResolver(vetSchema),
    defaultValues: {
      name: vet?.name ?? '',
      address: vet?.address ?? '',
      phone: vet?.phone ?? '',
    },
  });

  const onSubmit = async (data: VetFormValues) => {
    try {
      if (isEditing) {
        await updateVet({ ...data, latitude: coords[0], longitude: coords[1], imageUrl: imageUrl || undefined });
        toast.success('Veterinaria actualizada');
      } else {
        await createVet({ ...data, latitude: coords[0], longitude: coords[1], imageUrl: imageUrl || undefined });
        toast.success('¡Veterinaria registrada!');
      }
    } catch (err) {
      const { detail } = parseProblemDetails(err);
      toast.error(detail);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <div className="h-7 w-7 animate-spin rounded-full border-4 border-terracota-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      {pickerOpen && (
        <LocationPickerOverlay
          initial={coords}
          onConfirm={(lat, lng) => { setCoords([lat, lng]); setPickerOpen(false); }}
          onCancel={() => setPickerOpen(false)}
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div>
          <label className="label">Nombre</label>
          <input className="input" placeholder="Ej: Clínica Veterinaria San Roque" {...register('name')} />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
        </div>

        <div>
          <label className="label">Dirección</label>
          <input className="input" placeholder="Ej: Av. Providencia 1234" {...register('address')} />
          {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address.message}</p>}
        </div>

        <div>
          <label className="label">Teléfono</label>
          <input className="input" placeholder="Ej: +56 9 1234 5678" {...register('phone')} />
          {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="label">Foto (opcional)</label>
          <ImageUpload
            bucket="vets"
            ownerId={user?.username ?? 'anon'}
            value={imageUrl}
            onChange={setImageUrl}
            onError={(err) => toast.error(err.message)}
          />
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

        <button type="submit" disabled={isPending} className="btn-primary">
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              {isEditing ? 'Actualizando...' : 'Registrando...'}
            </span>
          ) : isEditing ? 'Actualizar veterinaria' : 'Registrar veterinaria'}
        </button>
      </form>
    </>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export function UserProfilePage() {
  const { user, hasRole } = useAuth();
  const { data: pets, isLoading } = useMyPets();
  const canHaveVet = hasRole(ROLE_REFUGIO) || hasRole(ROLE_ADMIN);

  return (
    <div className="min-h-screen bg-crema-50">
      <AppHeader />

      <main className="mx-auto max-w-5xl px-4 py-10">
        {/* Avatar + username */}
        <div className="mb-10 flex flex-col items-center gap-3">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-terracota-100 shadow-md">
            <UserCircle2 size={72} className="text-terracota-400" strokeWidth={1.2} />
          </div>
          <h1 className="text-2xl font-extrabold text-carbon">{user?.username}</h1>
        </div>

        {/* Two-column layout */}
        <div className={`grid gap-8 ${canHaveVet ? 'md:grid-cols-2' : 'max-w-lg mx-auto'}`}>

          {/* ── Left: Pets ── */}
          <div>
            <h2 className="mb-4 text-lg font-extrabold text-carbon">Mis mascotas</h2>

            {isLoading && (
              <div className="flex justify-center py-8">
                <div className="h-7 w-7 animate-spin rounded-full border-4 border-terracota-500 border-t-transparent" />
              </div>
            )}

            {!isLoading && pets?.length === 0 && (
              <p className="text-sm text-gray-400">Aún no tienes mascotas registradas.</p>
            )}

            <div className="flex flex-col gap-4">
              {pets?.map((pet) => <PetRow key={pet.id} pet={pet} />)}
            </div>
          </div>

          {/* ── Right: Vet ── */}
          {canHaveVet && (
            <div>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-carbon">
                <Stethoscope size={18} className="text-verde-400" />
                Mi veterinaria
              </h2>
              <div className="card">
                <VetForm />
              </div>
            </div>
          )}
        </div>
      </main>
      <AppFooter />
    </div>
  );
}

// ─── Pet row ───────────────────────────────────────────────────────────────

function PetRow({ pet }: { pet: PetDto }) {
  const [editOpen, setEditOpen] = useState(false);
  const markFound = useMarkFound(pet.id);
  const markLost = useMarkLost(pet.id);
  const isPending = markFound.isPending || markLost.isPending;

  const handleToggleLost = async () => {
    try {
      if (pet.lost) {
        await markFound.mutateAsync();
        toast.success(`${pet.name} marcada como encontrada 🎉`);
      } else {
        await markLost.mutateAsync();
        toast.success(`${pet.name} marcada como perdida`);
      }
    } catch {
      toast.error('No se pudo actualizar el estado');
    }
  };

  return (
    <div className="card flex flex-col gap-4">
      <div className="flex items-center gap-4">
        {pet.imageUrl ? (
          <img
            src={pet.imageUrl}
            alt={pet.name}
            className="h-16 w-16 flex-shrink-0 rounded-xl object-cover shadow-sm"
          />
        ) : (
          <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-crema-100 text-4xl">
            {typeEmoji[pet.type] ?? '🐾'}
          </div>
        )}

        <div className="flex-1">
          <p className="font-extrabold text-carbon">{pet.name}</p>
          <p className="text-xs text-gray-400">
            {typeEmoji[pet.type] ?? '🐾'} {pet.type} · {pet.age} año{pet.age !== 1 ? 's' : ''}
          </p>
          {pet.description && (
            <p className="mt-1 text-xs text-gray-500 line-clamp-2">{pet.description}</p>
          )}
        </div>

        {pet.lost && (
          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-600">
            Perdida
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setEditOpen(true)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-carbon hover:bg-crema-100"
        >
          <Pencil size={14} />
          Actualizar
        </button>

        <button
          onClick={() => void handleToggleLost()}
          disabled={isPending}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition disabled:opacity-60 ${
            pet.lost
              ? 'bg-verde-400 text-white hover:bg-verde-500'
              : 'bg-red-100 text-red-600 hover:bg-red-200'
          }`}
        >
          {isPending ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : pet.lost ? (
            '✓ Marcar encontrada'
          ) : (
            '⚠ Marcar perdida'
          )}
        </button>
      </div>

      {editOpen && <EditPetModal pet={pet} onClose={() => setEditOpen(false)} />}
    </div>
  );
}

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { useAuth } from '@/auth/useAuth';
import { parseProblemDetails } from '@/lib/parseProblemDetails';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { useCreatePet } from '../hooks/useMyPets';

const schema = z.object({
  name: z.string().min(1, 'Requerido').max(100),
  type: z.enum(['DOG', 'CAT', 'OTHER']),
  age: z.coerce.number().int().min(0),
  description: z.string().max(500).optional(),
  lost: z.boolean(),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

type FormValues = z.infer<typeof schema>;

interface CreatePetModalProps {
  onClose: () => void;
}

export function CreatePetModal({ onClose }: CreatePetModalProps) {
  const { user } = useAuth();
  const [imageUrl, setImageUrl] = useState('');
  const createPet = useCreatePet();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'DOG', lost: false, latitude: -33.45, longitude: -70.67 },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      await createPet.mutateAsync({
        ...data,
        imageUrl: imageUrl || undefined,
      });
      toast.success('Mascota agregada 🐾');
      onClose();
    } catch (err) {
      const { detail } = parseProblemDetails(err);
      toast.error(detail);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl" style={{ maxHeight: '90vh' }}>
        <div className="flex items-center justify-between border-b border-crema-100 px-6 py-4">
          <h2 className="text-lg font-extrabold text-carbon">Agregar mascota</h2>
          <button onClick={onClose} aria-label="Cerrar" className="rounded-lg p-1 hover:bg-crema-100">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 p-6">
          <div>
            <label className="label">Nombre</label>
            <input className="input" placeholder="Ej: Firulais" {...register('name')} />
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
              <input type="number" min={0} className="input" placeholder="0" {...register('age')} />
              {errors.age && <p className="mt-1 text-xs text-red-600">{errors.age.message}</p>}
            </div>
          </div>

          <div>
            <label className="label">Descripción (incluye contacto)</label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Color, señas particulares, teléfono de contacto..."
              {...register('description')}
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="label">Latitud</label>
              <input type="number" step="any" className="input" {...register('latitude')} />
              {errors.latitude && <p className="mt-1 text-xs text-red-600">{errors.latitude.message}</p>}
            </div>
            <div className="flex-1">
              <label className="label">Longitud</label>
              <input type="number" step="any" className="input" {...register('longitude')} />
              {errors.longitude && <p className="mt-1 text-xs text-red-600">{errors.longitude.message}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" id="lost" className="h-4 w-4 accent-terracota-500" {...register('lost')} />
            <label htmlFor="lost" className="text-sm font-semibold text-carbon">
              Está perdida actualmente
            </label>
          </div>

          <div>
            <label className="label">Foto (opcional)</label>
            <ImageUpload
              bucket="pets"
              ownerId={user?.username ?? 'anon'}
              value={imageUrl}
              onChange={setImageUrl}
              onError={(err) => toast.error(err.message)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
            <button type="submit" disabled={isSubmitting || createPet.isPending} className="btn-primary flex-1">
              {(isSubmitting || createPet.isPending) ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : null}
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


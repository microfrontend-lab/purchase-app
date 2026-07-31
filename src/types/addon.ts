export interface Addon {
  id: 'online_service' | 'large_storage' | 'custom_profile';
  title: string;
  subtitle: string;
  monthPrice: number;
  yearPrice: number;
}

export type AddonId = Addon['id'];

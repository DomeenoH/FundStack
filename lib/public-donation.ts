import { getPublicAvatarUrl, maskContact } from './avatar-utils';
import type { Donation, MergedDonor } from './donor-utils';

export type PublicDonation = {
  id: number;
  user_name: string;
  user_avatar_url: string;
  user_contact_masked: string;
  user_url?: string | null;
  amount: number;
  payment_method: string;
  user_message?: string | null;
  created_at: string;
  status: string;
  reply_content?: string;
  reply_at?: Date | string;
};

export type PublicMergedDonor = {
  id: string;
  user_name: string;
  user_avatar_url: string;
  user_contact_masked: string;
  user_url?: string;
  amount: number;
  payment_method: string;
  user_message?: string | null;
  created_at: string;
  status: string;
  donation_count: number;
};

export type PublicDonorProfile = {
  id: string;
  user_name: string;
  user_avatar_url: string;
  user_contact_masked: string;
  user_url?: string;
  total_amount: number;
  donation_count: number;
  last_donation_at: string;
};

export type PublicDonationDetail = PublicDonation & {
  user_avatar_url: string;
  user_contact_masked: string;
};

export function toPublicDonation(donation: Donation): PublicDonation {
  return {
    id: donation.id,
    user_name: donation.user_name,
    user_avatar_url: getPublicAvatarUrl(donation.user_email ?? undefined, 40),
    user_contact_masked: maskContact(donation.user_email ?? undefined),
    user_url: donation.user_url,
    amount: Number(donation.amount || 0),
    payment_method: donation.payment_method,
    user_message: donation.user_message,
    created_at:
      donation.created_at instanceof Date
        ? donation.created_at.toISOString()
        : donation.created_at?.toString() || '',
    status: donation.status,
    reply_content: donation.reply_content,
    reply_at: donation.reply_at,
  };
}

export function toPublicDonationDetail(donation: Donation): PublicDonationDetail {
  return {
    ...toPublicDonation(donation),
    user_avatar_url: getPublicAvatarUrl(donation.user_email ?? undefined, 64),
  };
}

export function toPublicDonorProfile(donor: MergedDonor): PublicDonorProfile {
  return {
    id: donor.id,
    user_name: donor.user_name,
    user_avatar_url: getPublicAvatarUrl(donor.user_email ?? undefined, 80),
    user_contact_masked: maskContact(donor.user_email ?? undefined),
    user_url: donor.user_url,
    total_amount: donor.total_amount,
    donation_count: donor.donation_count,
    last_donation_at: donor.last_donation_at,
  };
}

export function toPublicMergedDonor(donor: MergedDonor): PublicMergedDonor {
  const latestDonation = donor.donations[0];

  return {
    id: donor.id,
    user_name: donor.user_name,
    user_avatar_url: getPublicAvatarUrl(donor.user_email ?? undefined, 40),
    user_contact_masked: maskContact(donor.user_email ?? undefined),
    user_url: donor.user_url,
    amount: donor.total_amount,
    payment_method: latestDonation.payment_method,
    user_message: latestDonation.user_message,
    created_at: donor.last_donation_at,
    status: latestDonation.status,
    donation_count: donor.donation_count,
  };
}

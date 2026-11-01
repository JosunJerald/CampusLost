import { supabase } from '../lib/supabase';

export interface ItemRecord {
  id?: string;
  ref_code?: string;
  title: string;
  category: string;
  type: 'lost' | 'found';
  brand?: string;
  color_tags?: string[];
  facility: string;
  specific_location?: string;
  incident_date: string;
  time_window?: string;
  description?: string;
  secret_proof?: string;
  custody_status?: 'reported' | 'in_custody' | 'awaiting_claim' | 'reunited';
  locker_number?: string;
  reporter_id?: string;
  created_at?: string;
}

// 1. Fetch all items from Supabase
export async function getCampusItems() {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching items from Supabase:', error);
    throw error;
  }
  return data || [];
}

// 2. Insert a new reported item into Supabase
export async function createItemReport(item: ItemRecord, userId?: string) {
  const prefix = item.type === 'lost' ? 'LST' : 'FND';
  const refCode = `EEC-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

  const { data, error } = await supabase
    .from('items')
    .insert([
      {
        ...item,
        ref_code: refCode,
        reporter_id: userId || null,
        custody_status: item.type === 'found' ? 'in_custody' : 'reported',
      },
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creating item in Supabase:', error);
    throw error;
  }
  return data;
}

// 3. Submit an anti-fraud ownership claim into Supabase
export async function submitOwnershipClaim(itemId: string, claimantId: string, proof: string) {
  const num = Math.floor(1000 + Math.random() * 9000);
  const ticketCode = `EEC-CLM-${num}`;
  const verificationToken = `${num}-AUTH`;

  const { data, error } = await supabase
    .from('claims')
    .insert([
      {
        ticket_code: ticketCode,
        item_id: itemId,
        claimant_id: claimantId,
        submitted_proof: proof,
        verification_token: verificationToken,
        status: 'pending',
      },
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creating claim in Supabase:', error);
    throw error;
  }
  return data;
}
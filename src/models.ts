import type {Filters} from './BoatFilters';
export type Translate = (tr: string, en: string) => string;
export type Session = { accessToken: string; refreshToken: string; user: Profile };
export type BoatFeatures = {boatId:string;boatType:string;rentalType:string;accommodationCapacity:number|null;cabins:number|null;toilets:number|null;lengthMeters:number|null;buildYear:number|null;petFriendly:boolean;luxury:boolean;instantBooking:boolean;superOwner:boolean;rating:number|null};
export type Boat = { features?:BoatFeatures|null; id: string; name: string; location: string; description: string; imageUrl: string; capacity: number; dailyPrice: number };
export type Search = { location: string; start: string; end: string; guests: number;filters?:Filters };
export type Booking = { id: string; userId: string; boatId: string; start: string; end: string; guests: number; total: number; status: string; paymentStatus: string };
export type Plan = { id: string; userId:string; bookingId: string; name: string; participants: number };
export type Meal = { id: string; addedByUserId: string|null; day: string; slot: Slot; recipeId: string };
export type Slot = 'Breakfast' | 'Lunch' | 'Dinner';
export type Recipe = { imageUrl?:string; id: string; name: string; nameEn: string; servings?:number; instructions?:string; ingredients?:Ingredient[] };
export type Ingredient = { productGroupId: string; name: string; quantity: number; unit: string };
export type Market = { id: string; name: string };
export type Product = { id: string; productGroupId: string; brandId: number; brandName: string; categoryId: number; categoryName: string; categoryNameEn: string; categorySortOrder: number; name: string; unit: string; packQuantity: number; price: number };
export type Catalog = { market: Market; products: Product[] };
export type Comparison = { complete: boolean; rows: { productId: string; productGroupId: string; name: string; unit: string; required: number; inCart: number; missing: number }[] };
export type CartStatus = {
  now: string; opensAt: string; closesAt: string; editClosesAt: string;
  opensOn: string; closesOn: string; today: string; canEdit: boolean; canPay: boolean;
  cart: null | { marketId: string; marketName: string; confirmedAt: string; paidAt?: string | null; paymentMethod?: PaymentMethod|null; total: number;
    items: { productId: string; name: string; unit: string; packs: number; packQuantity: number; unitPrice: number }[]; comparison: Comparison };
};

export const bookingPaid = (booking: Booking) => booking.status === 'Confirmed' && ['PaidDemo','NotRequired'].includes(booking.paymentStatus);
export const currency = (amount: number, english: boolean) =>
  new Intl.NumberFormat(english ? 'en-GB' : 'tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
export const ingredientName = (name: string, t: Translate) => {
  const [en, tr] = name.split(' / ');
  return t(tr ?? en, en);
};
export const quantity = (amount: number, unit: string, t: Translate) => amount + ' ' + (unit === 'piece' ? t('adet','pieces') : unit);
export const dateKey = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()]
  .map((part, index) => String(part).padStart(index ? 2 : 4, '0')).join('-');
export const parseDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
};
export const dayCount = (start: string, end: string) =>
  (Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / 86_400_000;
export function dayAfter(value: string, offset: number) {
  const date = parseDate(value);
  date.setDate(date.getDate() + offset);
  return dateKey(date);
}
export function todayInTurkey() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date());
  const value = (type: string) => parts.find(part => part.type === type)?.value;
  return [value('year'), value('month'), value('day')].join('-');
}

export type Profile = {id:string;name:string;email:string;role:string;code:string;active?:boolean;hasPassword:boolean;googleConnected:boolean};
export type PlanAccess = {canAddMeals:boolean;canRemoveMeals:boolean;canShop:boolean;canShare:boolean};
export type Invitation = {id:string;planId:string;senderName:string;senderCode:string;recipientName:string;recipientCode:string;boatName:string;start:string;end:string;status:'Pending'|'Accepted'|'Declined'|'Revoked';seenAt:string|null};
export type Notifications = {items:Invitation[];unreadCount:number};
export type Draft = {catalog:Catalog;packs:Record<string,number>};
export type PaymentMethod = 'Cash'|'Card'|'Transfer';
export type SavedCart = NonNullable<CartStatus['cart']>;
export const dateTime = (date:string) => new Date(date).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'});
export const formatDay = (date:string) => new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',weekday:'short',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));

export type FeaturedBoat = {boat:Boat;sponsored:boolean};

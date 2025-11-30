export type Picture = {
  id: number;
  src: string;
  dateTaken: string;
  datePosted: string;
  description: string;
  price: number;
  photographer: Person;
  editors: Person[];
  equipment: Equipment[];
};

export type Person = {
  name: string;
  email: string;
  description: string;
  avatar: string;
};

export type Equipment = {
  type: string;
  items: {
    name: string;
    vendors: { name: string; price: number }[];
  }[];
};

export interface DailyPictureData {
  day_of_week: string;
  total_pictures: number;
}

export type TotalSalesInLastTenDaysData = {
  date_ordered: string;
  total_price: number;
}[];

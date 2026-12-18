export interface OfficeLocation {
  city: string
  address: string
  building: string
  transit: string
  lat: number
  lon: number
  note?: string
}

export const officeByCompanyId: Record<string, OfficeLocation> = {
  c1: {
    city: "Алматы",
    address: "пр. Аль-Фараби, 77/7",
    building: "БЦ Esentai Tower, 14 этаж",
    transit: "10 мин от ст. м. «Байконур», своя парковка",
    lat: 43.2183,
    lon: 76.9284,
  },
  c2: {
    city: "Москва",
    address: "Пресненская наб., 12",
    building: "ММДЦ «Москва-Сити», Башня Федерация",
    transit: "3 мин пешком от ст. м. «Деловой центр»",
    lat: 55.7496,
    lon: 37.5374,
  },
  c3: {
    city: "Санкт-Петербург",
    address: "Аптекарская наб., 20",
    building: "БЦ Avenue Page, 7 этаж",
    transit: "12 мин пешком от ст. м. «Петроградская»",
    lat: 59.9781,
    lon: 30.3198,
  },
  c4: {
    city: "Астана",
    address: "ул. Достык, 16",
    building: "БЦ Talan Towers, 9 этаж",
    transit: "Левый берег, рядом с Байтереком",
    lat: 51.1282,
    lon: 71.4305,
  },
  c5: {
    city: "Новосибирск",
    address: "ул. Николаева, 11",
    building: "Технопарк Новосибирского Академгородка",
    transit: "Академгородок, корпоративный шаттл от м. «Речной вокзал»",
    lat: 54.8578,
    lon: 83.1112,
  },
  c6: {
    city: "Алматы",
    address: "ул. Байзакова, 280",
    building: "Коворкинг-хаб Smart.Point",
    transit: "5 мин от ст. м. «Байконур» · посещение офиса по желанию",
    lat: 43.2374,
    lon: 76.9149,
    note: "Команда работает удалённо, но для встреч открыт хаб",
  },
}

const fallbackByCity: Record<string, OfficeLocation> = {
  Алматы: officeByCompanyId.c1,
  Москва: officeByCompanyId.c2,
  "Санкт-Петербург": officeByCompanyId.c3,
  Астана: officeByCompanyId.c4,
  Новосибирск: officeByCompanyId.c5,
}

export function getOfficeLocation(companyId: string, jobCity: string): OfficeLocation {
  if (jobCity && fallbackByCity[jobCity] && officeByCompanyId[companyId]?.city !== jobCity) {
    return fallbackByCity[jobCity]
  }
  return officeByCompanyId[companyId] ?? fallbackByCity[jobCity] ?? officeByCompanyId.c1
}

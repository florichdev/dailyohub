import { useState } from 'react';
import { ArrowLeft, Search, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import FavoriteButton from '@/components/FavoriteButton';

const regions = [
  { code: '01', name: 'Республика Адыгея', city: 'Майкоп' },
  { code: '02', name: 'Республика Башкортостан', city: 'Уфа' },
  { code: '03', name: 'Республика Бурятия', city: 'Улан-Удэ' },
  { code: '04', name: 'Республика Алтай', city: 'Горно-Алтайск' },
  { code: '05', name: 'Республика Дагестан', city: 'Махачкала' },
  { code: '06', name: 'Республика Ингушетия', city: 'Магас' },
  { code: '07', name: 'Кабардино-Балкарская Республика', city: 'Нальчик' },
  { code: '08', name: 'Республика Калмыкия', city: 'Элиста' },
  { code: '09', name: 'Карачаево-Черкесская Республика', city: 'Черкесск' },
  { code: '10', name: 'Республика Карелия', city: 'Петрозаводск' },
  { code: '11', name: 'Республика Коми', city: 'Сыктывкар' },
  { code: '12', name: 'Республика Марий Эл', city: 'Йошкар-Ола' },
  { code: '13', name: 'Республика Мордовия', city: 'Саранск' },
  { code: '14', name: 'Республика Саха (Якутия)', city: 'Якутск' },
  { code: '15', name: 'Республика Северная Осетия — Алания', city: 'Владикавказ' },
  { code: '16', name: 'Республика Татарстан', city: 'Казань' },
  { code: '17', name: 'Республика Тыва', city: 'Кызыл' },
  { code: '18', name: 'Удмуртская Республика', city: 'Ижевск' },
  { code: '19', name: 'Республика Хакасия', city: 'Абакан' },
  { code: '20', name: 'Чеченская Республика', city: 'Грозный' },
  { code: '21', name: 'Чувашская Республика', city: 'Чебоксары' },
  { code: '22', name: 'Алтайский край', city: 'Барнаул' },
  { code: '23', name: 'Краснодарский край', city: 'Краснодар' },
  { code: '24', name: 'Красноярский край', city: 'Красноярск' },
  { code: '25', name: 'Приморский край', city: 'Владивосток' },
  { code: '26', name: 'Ставропольский край', city: 'Ставрополь' },
  { code: '27', name: 'Хабаровский край', city: 'Хабаровск' },
  { code: '28', name: 'Амурская область', city: 'Благовещенск' },
  { code: '29', name: 'Архангельская область', city: 'Архангельск' },
  { code: '30', name: 'Астраханская область', city: 'Астрахань' },
  { code: '31', name: 'Белгородская область', city: 'Белгород' },
  { code: '32', name: 'Брянская область', city: 'Брянск' },
  { code: '33', name: 'Владимирская область', city: 'Владимир' },
  { code: '34', name: 'Волгоградская область', city: 'Волгоград' },
  { code: '35', name: 'Вологодская область', city: 'Вологда' },
  { code: '36', name: 'Воронежская область', city: 'Воронеж' },
  { code: '37', name: 'Ивановская область', city: 'Иваново' },
  { code: '38', name: 'Иркутская область', city: 'Иркутск' },
  { code: '39', name: 'Калининградская область', city: 'Калининград' },
  { code: '40', name: 'Калужская область', city: 'Калуга' },
  { code: '41', name: 'Камчатский край', city: 'Петропавловск-Камчатский' },
  { code: '42', name: 'Кемеровская область', city: 'Кемерово' },
  { code: '43', name: 'Кировская область', city: 'Киров' },
  { code: '44', name: 'Костромская область', city: 'Кострома' },
  { code: '45', name: 'Курганская область', city: 'Курган' },
  { code: '46', name: 'Курская область', city: 'Курск' },
  { code: '47', name: 'Ленинградская область', city: 'Санкт-Петербург' },
  { code: '48', name: 'Липецкая область', city: 'Липецк' },
  { code: '49', name: 'Магаданская область', city: 'Магадан' },
  { code: '50', name: 'Московская область', city: 'Москва' },
  { code: '51', name: 'Мурманская область', city: 'Мурманск' },
  { code: '52', name: 'Нижегородская область', city: 'Нижний Новгород' },
  { code: '53', name: 'Новгородская область', city: 'Великий Новгород' },
  { code: '54', name: 'Новосибирская область', city: 'Новосибирск' },
  { code: '55', name: 'Омская область', city: 'Омск' },
  { code: '56', name: 'Оренбургская область', city: 'Оренбург' },
  { code: '57', name: 'Орловская область', city: 'Орёл' },
  { code: '58', name: 'Пензенская область', city: 'Пенза' },
  { code: '59', name: 'Пермский край', city: 'Пермь' },
  { code: '60', name: 'Псковская область', city: 'Псков' },
  { code: '61', name: 'Ростовская область', city: 'Ростов-на-Дону' },
  { code: '62', name: 'Рязанская область', city: 'Рязань' },
  { code: '63', name: 'Самарская область', city: 'Самара' },
  { code: '64', name: 'Саратовская область', city: 'Саратов' },
  { code: '65', name: 'Сахалинская область', city: 'Южно-Сахалинск' },
  { code: '66', name: 'Свердловская область', city: 'Екатеринбург' },
  { code: '67', name: 'Смоленская область', city: 'Смоленск' },
  { code: '68', name: 'Тамбовская область', city: 'Тамбов' },
  { code: '69', name: 'Тверская область', city: 'Тверь' },
  { code: '70', name: 'Томская область', city: 'Томск' },
  { code: '71', name: 'Тульская область', city: 'Тула' },
  { code: '72', name: 'Тюменская область', city: 'Тюмень' },
  { code: '73', name: 'Ульяновская область', city: 'Ульяновск' },
  { code: '74', name: 'Челябинская область', city: 'Челябинск' },
  { code: '75', name: 'Забайкальский край', city: 'Чита' },
  { code: '76', name: 'Ярославская область', city: 'Ярославль' },
  { code: '77', name: 'Москва', city: 'Москва' },
  { code: '78', name: 'Санкт-Петербург', city: 'Санкт-Петербург' },
  { code: '79', name: 'Еврейская автономная область', city: 'Биробиджан' },
  { code: '82', name: 'Республика Крым', city: 'Симферополь' },
  { code: '83', name: 'Ненецкий автономный округ', city: 'Нарьян-Мар' },
  { code: '86', name: 'Ханты-Мансийский автономный округ', city: 'Ханты-Мансийск' },
  { code: '87', name: 'Чукотский автономный округ', city: 'Анадырь' },
  { code: '89', name: 'Ямало-Ненецкий автономный округ', city: 'Салехард' },
  { code: '91', name: 'Республика Крым', city: 'Симферополь' },
  { code: '92', name: 'Севастополь', city: 'Севастополь' },
  { code: '95', name: 'Чеченская Республика', city: 'Грозный' },
];

export default function RegionCodes() {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRegions = regions.filter(region =>
    region.code.includes(searchQuery) ||
    region.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    region.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Link
          to="/reference"
          className={`inline-flex items-center gap-2 mb-6 ${
            theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
          Назад к справочникам
        </Link>

        <div className={`rounded-2xl shadow-xl p-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="mb-6">
            <div className="text-center flex-1">
              <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-blue-900' : 'bg-blue-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <MapPin className={`w-8 h-8 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              </div>
              <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Коды регионов РФ
              </h1>
              <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Справочник автомобильных кодов регионов России
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <FavoriteButton
                toolId="region-codes"
                toolName="Коды регионов РФ"
                category="reference"
              />
            </div>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по коду, названию или городу..."
                className={`w-full pl-10 pr-4 py-3 rounded-xl ${
                  theme === 'dark'
                    ? 'bg-gray-700 text-white placeholder-gray-400'
                    : 'bg-gray-100 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRegions.map((region) => (
              <div
                key={region.code}
                className={`p-4 rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`text-2xl font-bold px-3 py-1 rounded-lg ${
                    theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
                  }`}>
                    {region.code}
                  </div>
                  <div className="flex-1">
                    <div className={`font-semibold mb-1 ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {region.name}
                    </div>
                    <div className={`text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {region.city}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredRegions.length === 0 && (
            <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Регионы не найдены
            </div>
          )}
        </div>

        <div className={`mt-6 p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            О кодах регионов
          </h2>
          <div className={`space-y-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <p>• Коды используются на автомобильных номерах</p>
            <p>• Каждый регион имеет уникальный двузначный код</p>
            <p>• Некоторые регионы имеют дополнительные коды из-за большого количества автомобилей</p>
          </div>
        </div>
      </div>
    </div>
  );
}

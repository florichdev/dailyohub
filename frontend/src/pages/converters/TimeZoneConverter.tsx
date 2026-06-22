import React, { useState, useEffect } from 'react'
import { ArrowLeft, Clock, Users, Calendar, Copy, Check, Globe } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface TimeZone {
  id: string
  name: string
  offset: number
  city: string
  country: string
}

interface WorldClock {
  timezone: TimeZone
  time: Date
}

interface Meeting {
  id: string
  title: string
  datetime: string
  participants: string[]
}

const timeZones: TimeZone[] = [
  { id: 'utc', name: 'UTC', offset: 0, city: 'Лондон', country: 'Великобритания' },
  { id: 'msk', name: 'MSK', offset: 3, city: 'Москва', country: 'Россия' },
  { id: 'est', name: 'EST', offset: -5, city: 'Нью-Йорк', country: 'США' },
  { id: 'pst', name: 'PST', offset: -8, city: 'Лос-Анджелес', country: 'США' },
  { id: 'jst', name: 'JST', offset: 9, city: 'Токио', country: 'Япония' },
  { id: 'cst', name: 'CST', offset: 8, city: 'Пекин', country: 'Китай' },
  { id: 'ist', name: 'IST', offset: 5.5, city: 'Дели', country: 'Индия' },
  { id: 'cet', name: 'CET', offset: 1, city: 'Берлин', country: 'Германия' },
  { id: 'aest', name: 'AEST', offset: 10, city: 'Сидней', country: 'Австралия' },
  { id: 'brt', name: 'BRT', offset: -3, city: 'Сан-Паулу', country: 'Бразилия' },
  { id: 'eet', name: 'EET', offset: 2, city: 'Киев', country: 'Украина' },
  { id: 'cat', name: 'CAT', offset: 2, city: 'Кейптаун', country: 'ЮАР' },
  { id: 'gst', name: 'GST', offset: 4, city: 'Дубай', country: 'ОАЭ' },
  { id: 'kst', name: 'KST', offset: 9, city: 'Сеул', country: 'Южная Корея' },
  { id: 'nzst', name: 'NZST', offset: 12, city: 'Окленд', country: 'Новая Зеландия' },
  { id: 'hst', name: 'HST', offset: -10, city: 'Гонолулу', country: 'США' },
  { id: 'art', name: 'ART', offset: -3, city: 'Буэнос-Айрес', country: 'Аргентина' },
  { id: 'wet', name: 'WET', offset: 0, city: 'Лиссабон', country: 'Португалия' },
  { id: 'ict', name: 'ICT', offset: 7, city: 'Бангкок', country: 'Таиланд' },
  { id: 'wib', name: 'WIB', offset: 7, city: 'Джакарта', country: 'Индонезия' },
  { id: 'myt', name: 'MYT', offset: 8, city: 'Куала-Лумпур', country: 'Малайзия' }
]

export default function TimeZoneConverter() {
  const { theme } = useThemeStore()
  const [sourceTime, setSourceTime] = useState('')
  const [sourceTimezone, setSourceTimezone] = useState('msk')
  const [targetTimezone, setTargetTimezone] = useState('utc')
  const [convertedTime, setConvertedTime] = useState('')
  const [worldClocks, setWorldClocks] = useState<WorldClock[]>([])
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [newMeeting, setNewMeeting] = useState({ title: '', datetime: '', participants: '' })
  const [copiedTime, setCopiedTime] = useState<string | null>(null)

  // Инициализация мировых часов
  useEffect(() => {
    const popularTimezones = ['msk', 'utc', 'est', 'pst', 'jst', 'cet']
    const clocks = popularTimezones.map(tzId => ({
      timezone: timeZones.find(tz => tz.id === tzId)!,
      time: new Date()
    }))
    setWorldClocks(clocks)

    // Загрузка встреч из localStorage
    const savedMeetings = localStorage.getItem('timezone-meetings')
    if (savedMeetings) {
      setMeetings(JSON.parse(savedMeetings))
    }
  }, [])

  // Обновление мировых часов каждую секунду
  useEffect(() => {
    const interval = setInterval(() => {
      setWorldClocks(prev => prev.map(clock => ({
        ...clock,
        time: new Date()
      })))
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Конвертация времени
  useEffect(() => {
    if (sourceTime) {
      const sourceTimezoneData = timeZones.find(tz => tz.id === sourceTimezone)!
      const targetTimezoneData = timeZones.find(tz => tz.id === targetTimezone)!
      
      const [hours, minutes] = sourceTime.split(':').map(Number)
      const sourceDate = new Date()
      sourceDate.setHours(hours, minutes, 0, 0)
      
      // Конвертация через UTC
      const utcTime = sourceDate.getTime() - (sourceTimezoneData.offset * 60 * 60 * 1000)
      const targetTime = new Date(utcTime + (targetTimezoneData.offset * 60 * 60 * 1000))
      
      setConvertedTime(targetTime.toTimeString().slice(0, 5))
    } else {
      setConvertedTime('')
    }
  }, [sourceTime, sourceTimezone, targetTimezone])

  const getTimeInTimezone = (timezone: TimeZone): string => {
    const now = new Date()
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000)
    const targetTime = new Date(utc + (timezone.offset * 60 * 60 * 1000))
    return targetTime.toTimeString().slice(0, 8)
  }

  const addMeeting = () => {
    if (newMeeting.title && newMeeting.datetime) {
      const meeting: Meeting = {
        id: Date.now().toString(),
        title: newMeeting.title,
        datetime: newMeeting.datetime,
        participants: newMeeting.participants.split(',').map(p => p.trim()).filter(p => p)
      }
      
      const updatedMeetings = [...meetings, meeting]
      setMeetings(updatedMeetings)
      localStorage.setItem('timezone-meetings', JSON.stringify(updatedMeetings))
      setNewMeeting({ title: '', datetime: '', participants: '' })
    }
  }

  const deleteMeeting = (id: string) => {
    const updatedMeetings = meetings.filter(m => m.id !== id)
    setMeetings(updatedMeetings)
    localStorage.setItem('timezone-meetings', JSON.stringify(updatedMeetings))
  }

  const copyTime = (time: string, timezone: string) => {
    navigator.clipboard.writeText(`${time} (${timezone})`)
    setCopiedTime(`${time}-${timezone}`)
    setTimeout(() => setCopiedTime(null), 2000)
  }

  const getMeetingTimeInTimezone = (datetime: string, timezone: TimeZone): string => {
    const meetingDate = new Date(datetime)
    const utc = meetingDate.getTime() + (meetingDate.getTimezoneOffset() * 60000)
    const targetTime = new Date(utc + (timezone.offset * 60 * 60 * 1000))
    return targetTime.toLocaleString('ru-RU', { 
      day: '2-digit', 
      month: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-900 text-white' 
        : 'bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <Link 
          to="/converters" 
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-blue-400 hover:bg-gray-800'
              : 'text-blue-600 hover:bg-blue-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к конвертерам
        </Link>

        <div className="mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Конвертер часовых поясов
            </h1>
            <p className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Конвертируйте время между часовыми поясами и планируйте встречи
            </p>
          </div>
          <div className="flex justify-center mt-4">
            <FavoriteButton
              toolId="timezone-converter"
              toolName="Конвертер часовых поясов"
              category="converters"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Конвертер времени */}
          <div className={`p-6 rounded-2xl shadow-lg ${
            theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}>
            <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              <Clock className="w-6 h-6" />
              Конвертер времени
            </h2>

            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Время
                </label>
                <input
                  type="time"
                  value={sourceTime}
                  onChange={(e) => setSourceTime(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Из часового пояса
                  </label>
                  <select
                    value={sourceTimezone}
                    onChange={(e) => setSourceTimezone(e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  >
                    {timeZones.map(tz => (
                      <option key={tz.id} value={tz.id}>
                        {tz.name} - {tz.city} (UTC{tz.offset >= 0 ? '+' : ''}{tz.offset})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    В часовой пояс
                  </label>
                  <select
                    value={targetTimezone}
                    onChange={(e) => setTargetTimezone(e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  >
                    {timeZones.map(tz => (
                      <option key={tz.id} value={tz.id}>
                        {tz.name} - {tz.city} (UTC{tz.offset >= 0 ? '+' : ''}{tz.offset})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {convertedTime && (
                <div className={`p-4 rounded-lg ${
                  theme === 'dark' ? 'bg-blue-900/30 border border-blue-700' : 'bg-blue-50 border border-blue-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm ${theme === 'dark' ? 'text-blue-300' : 'text-blue-600'}`}>
                        Конвертированное время:
                      </p>
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>
                        {convertedTime}
                      </p>
                    </div>
                    <button
                      onClick={() => copyTime(convertedTime, timeZones.find(tz => tz.id === targetTimezone)?.name || '')}
                      className={`p-2 rounded-lg transition-colors ${
                        theme === 'dark' ? 'hover:bg-blue-800' : 'hover:bg-blue-100'
                      }`}
                    >
                      {copiedTime === `${convertedTime}-${timeZones.find(tz => tz.id === targetTimezone)?.name}` ? (
                        <Check className="w-5 h-5 text-green-500" />
                      ) : (
                        <Copy className={`w-5 h-5 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Мировые часы */}
          <div className={`p-6 rounded-2xl shadow-lg ${
            theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}>
            <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              <Globe className="w-6 h-6" />
              Мировые часы
            </h2>

            <div className="space-y-3">
              {worldClocks.map(clock => (
                <div key={clock.timezone.id} className={`p-4 rounded-lg border ${
                  theme === 'dark' ? 'border-gray-600 hover:bg-gray-700' : 'border-gray-200 hover:bg-gray-50'
                } transition-colors`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {clock.timezone.city}
                      </p>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {clock.timezone.name} (UTC{clock.timezone.offset >= 0 ? '+' : ''}{clock.timezone.offset})
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {getTimeInTimezone(clock.timezone)}
                      </p>
                      <button
                        onClick={() => copyTime(getTimeInTimezone(clock.timezone), clock.timezone.name)}
                        className={`text-xs px-2 py-1 rounded transition-colors ${
                          theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {copiedTime === `${getTimeInTimezone(clock.timezone)}-${clock.timezone.name}` ? 'Скопировано!' : 'Копировать'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Планировщик встреч */}
        <div className={`mt-8 p-6 rounded-2xl shadow-lg ${
          theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            <Users className="w-6 h-6" />
            Планировщик встреч
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Добавить встречу
              </h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Название встречи"
                  value={newMeeting.title}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, title: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
                <input
                  type="datetime-local"
                  value={newMeeting.datetime}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, datetime: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
                <input
                  type="text"
                  placeholder="Участники (через запятую)"
                  value={newMeeting.participants}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, participants: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
                <button
                  onClick={addMeeting}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Добавить встречу
                </button>
              </div>
            </div>

            <div>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Запланированные встречи
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {meetings.length === 0 ? (
                  <p className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Нет запланированных встреч
                  </p>
                ) : (
                  meetings.map(meeting => (
                    <div key={meeting.id} className={`p-4 rounded-lg border ${
                      theme === 'dark' ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-gray-50'
                    }`}>
                      <div className="flex items-start justify-between mb-2">
                        <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {meeting.title}
                        </h4>
                        <button
                          onClick={() => deleteMeeting(meeting.id)}
                          className={`text-red-500 hover:text-red-700 text-sm`}
                        >
                          Удалить
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                            Москва (MSK):
                          </p>
                          <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                            {getMeetingTimeInTimezone(meeting.datetime, timeZones.find(tz => tz.id === 'msk')!)}
                          </p>
                        </div>
                        <div>
                          <p className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                            UTC:
                          </p>
                          <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                            {getMeetingTimeInTimezone(meeting.datetime, timeZones.find(tz => tz.id === 'utc')!)}
                          </p>
                        </div>
                      </div>
                      
                      {meeting.participants.length > 0 && (
                        <div className="mt-2">
                          <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                            Участники:
                          </p>
                          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {meeting.participants.join(', ')}
                          </p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
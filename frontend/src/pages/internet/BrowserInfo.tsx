import { useState, useEffect } from 'react'
import { ArrowLeft, Monitor, Copy, Check, Globe, Smartphone, Laptop } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton';

interface BrowserData {
  userAgent: string
  browser: {
    name: string
    version: string
    engine: string
  }
  os: {
    name: string
    version: string
    architecture: string
  }
  device: {
    type: string
    vendor: string
    model: string
  }
  screen: {
    width: number
    height: number
    availWidth: number
    availHeight: number
    colorDepth: number
    pixelDepth: number
    devicePixelRatio: number
  }
  viewport: {
    width: number
    height: number
  }
  features: {
    cookies: boolean
    localStorage: boolean
    sessionStorage: boolean
    indexedDB: boolean
    webGL: boolean
    canvas: boolean
    geolocation: boolean
    notifications: boolean
    serviceWorker: boolean
    webAssembly: boolean
  }
  network: {
    online: boolean
    connection?: {
      effectiveType: string
      downlink: number
      rtt: number
    }
  }
  language: {
    primary: string
    supported: string[]
  }
  timezone: {
    name: string
    offset: number
  }
}

export default function BrowserInfo() {
  const { theme } = useThemeStore()
  const [browserData, setBrowserData] = useState<BrowserData | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  useEffect(() => {
    const detectBrowser = () => {
      const ua = navigator.userAgent
      let browserName = 'Unknown'
      let browserVersion = 'Unknown'
      let browserEngine = 'Unknown'

      // Определение браузера
      if (ua.includes('Chrome') && !ua.includes('Edg')) {
        browserName = 'Google Chrome'
        browserVersion = ua.match(/Chrome\/([0-9.]+)/)?.[1] || 'Unknown'
        browserEngine = 'Blink'
      } else if (ua.includes('Firefox')) {
        browserName = 'Mozilla Firefox'
        browserVersion = ua.match(/Firefox\/([0-9.]+)/)?.[1] || 'Unknown'
        browserEngine = 'Gecko'
      } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
        browserName = 'Safari'
        browserVersion = ua.match(/Version\/([0-9.]+)/)?.[1] || 'Unknown'
        browserEngine = 'WebKit'
      } else if (ua.includes('Edg')) {
        browserName = 'Microsoft Edge'
        browserVersion = ua.match(/Edg\/([0-9.]+)/)?.[1] || 'Unknown'
        browserEngine = 'Blink'
      } else if (ua.includes('Opera') || ua.includes('OPR')) {
        browserName = 'Opera'
        browserVersion = ua.match(/(?:Opera|OPR)\/([0-9.]+)/)?.[1] || 'Unknown'
        browserEngine = 'Blink'
      }

      // Определение ОС
      let osName = 'Unknown'
      let osVersion = 'Unknown'
      let osArch = 'Unknown'

      if (ua.includes('Windows NT')) {
        osName = 'Windows'
        const winVersion = ua.match(/Windows NT ([0-9.]+)/)?.[1]
        switch (winVersion) {
          case '10.0': osVersion = '10/11'; break
          case '6.3': osVersion = '8.1'; break
          case '6.2': osVersion = '8'; break
          case '6.1': osVersion = '7'; break
          default: osVersion = winVersion || 'Unknown'
        }
        osArch = ua.includes('WOW64') || ua.includes('Win64') ? 'x64' : 'x86'
      } else if (ua.includes('Mac OS X')) {
        osName = 'macOS'
        osVersion = ua.match(/Mac OS X ([0-9_]+)/)?.[1]?.replace(/_/g, '.') || 'Unknown'
        osArch = 'x64'
      } else if (ua.includes('Linux')) {
        osName = 'Linux'
        osArch = ua.includes('x86_64') ? 'x64' : 'x86'
      } else if (ua.includes('Android')) {
        osName = 'Android'
        osVersion = ua.match(/Android ([0-9.]+)/)?.[1] || 'Unknown'
        osArch = 'ARM'
      } else if (ua.includes('iPhone') || ua.includes('iPad')) {
        osName = ua.includes('iPad') ? 'iPadOS' : 'iOS'
        osVersion = ua.match(/OS ([0-9_]+)/)?.[1]?.replace(/_/g, '.') || 'Unknown'
        osArch = 'ARM64'
      }

      // Определение устройства
      let deviceType = 'Desktop'
      let deviceVendor = 'Unknown'
      let deviceModel = 'Unknown'

      if (ua.includes('Mobile') || ua.includes('Android')) {
        deviceType = 'Mobile'
      } else if (ua.includes('Tablet') || ua.includes('iPad')) {
        deviceType = 'Tablet'
      }

      if (ua.includes('iPhone')) {
        deviceVendor = 'Apple'
        deviceModel = 'iPhone'
      } else if (ua.includes('iPad')) {
        deviceVendor = 'Apple'
        deviceModel = 'iPad'
      } else if (ua.includes('Samsung')) {
        deviceVendor = 'Samsung'
      } else if (ua.includes('Huawei')) {
        deviceVendor = 'Huawei'
      }

      // Проверка возможностей
      const features = {
        cookies: navigator.cookieEnabled,
        localStorage: typeof Storage !== 'undefined',
        sessionStorage: typeof sessionStorage !== 'undefined',
        indexedDB: 'indexedDB' in window,
        webGL: (() => {
          try {
            const canvas = document.createElement('canvas')
            return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
          } catch {
            return false
          }
        })(),
        canvas: (() => {
          try {
            const canvas = document.createElement('canvas')
            return !!(canvas.getContext && canvas.getContext('2d'))
          } catch {
            return false
          }
        })(),
        geolocation: 'geolocation' in navigator,
        notifications: 'Notification' in window,
        serviceWorker: 'serviceWorker' in navigator,
        webAssembly: 'WebAssembly' in window
      }

      // Сетевая информация
      const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection
      const networkInfo = {
        online: navigator.onLine,
        connection: connection ? {
          effectiveType: connection.effectiveType || 'Unknown',
          downlink: connection.downlink || 0,
          rtt: connection.rtt || 0
        } : undefined
      }

      // Языковые настройки
      const languages = navigator.languages || [navigator.language]

      // Временная зона
      const timezone = {
        name: Intl.DateTimeFormat().resolvedOptions().timeZone,
        offset: new Date().getTimezoneOffset()
      }

      const data: BrowserData = {
        userAgent: ua,
        browser: {
          name: browserName,
          version: browserVersion,
          engine: browserEngine
        },
        os: {
          name: osName,
          version: osVersion,
          architecture: osArch
        },
        device: {
          type: deviceType,
          vendor: deviceVendor,
          model: deviceModel
        },
        screen: {
          width: screen.width,
          height: screen.height,
          availWidth: screen.availWidth,
          availHeight: screen.availHeight,
          colorDepth: screen.colorDepth,
          pixelDepth: screen.pixelDepth,
          devicePixelRatio: window.devicePixelRatio
        },
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight
        },
        features,
        network: networkInfo,
        language: {
          primary: navigator.language,
          supported: [...languages]
        },
        timezone
      }

      setBrowserData(data)
    }

    detectBrowser()

    // Обновляем размер viewport при изменении размера окна
    const handleResize = () => {
      setBrowserData(prev => prev ? {
        ...prev,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight
        }
      } : null)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(fieldName)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (err) {
      console.error('Ошибка копирования:', err)
    }
  }

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType.toLowerCase()) {
      case 'mobile':
        return <Smartphone className="w-5 h-5" />
      case 'tablet':
        return <Smartphone className="w-5 h-5" />
      default:
        return <Laptop className="w-5 h-5" />
    }
  }

  if (!browserData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const InfoCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
      <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
        {title}
      </h3>
      {children}
    </div>
  )

  const InfoRow = ({ label, value, copyable = false }: { label: string; value: string; copyable?: boolean }) => (
    <div className="flex justify-between items-center py-2">
      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{label}:</span>
      <div className="flex items-center space-x-2">
        <span className={`font-mono text-sm ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
          {value}
        </span>
        {copyable && (
          <button
            onClick={() => copyToClipboard(value, label)}
            className={`p-1 rounded transition-colors ${
              copiedField === label
                ? 'text-green-600 dark:text-green-400'
                : theme === 'dark'
                  ? 'text-gray-400 hover:text-gray-200'
                  : 'text-gray-500 hover:text-gray-700'
            }`}
            title="Копировать"
          >
            {copiedField === label ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/internet" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к интернету</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-center flex-1">
          <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-purple-900' : 'bg-purple-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
            <Monitor className={`w-8 h-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
          </div>
          <h1 className={`text-3xl font-bold mb-2 text-center ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Информация о браузере
          </h1>
          <p className={`text-base text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Подробные данные о вашем браузере и системе
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="browser-info"
            toolName="Информация о браузере"
            category="internet"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Браузер */}
          <InfoCard title="Браузер">
            <div className="space-y-1">
              <InfoRow label="Название" value={browserData.browser.name} />
              <InfoRow label="Версия" value={browserData.browser.version} />
              <InfoRow label="Движок" value={browserData.browser.engine} />
            </div>
          </InfoCard>

          {/* Операционная система */}
          <InfoCard title="Операционная система">
            <div className="space-y-1">
              <InfoRow label="ОС" value={browserData.os.name} />
              <InfoRow label="Версия" value={browserData.os.version} />
              <InfoRow label="Архитектура" value={browserData.os.architecture} />
            </div>
          </InfoCard>

          {/* Устройство */}
          <InfoCard title="Устройство">
            <div className="space-y-1">
              <div className="flex justify-between items-center py-2">
                <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Тип:</span>
                <div className="flex items-center space-x-2">
                  {getDeviceIcon(browserData.device.type)}
                  <span className={`font-mono text-sm ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    {browserData.device.type}
                  </span>
                </div>
              </div>
              <InfoRow label="Производитель" value={browserData.device.vendor} />
              <InfoRow label="Модель" value={browserData.device.model} />
            </div>
          </InfoCard>

          {/* Экран */}
          <InfoCard title="Экран">
            <div className="space-y-1">
              <InfoRow label="Разрешение" value={`${browserData.screen.width}×${browserData.screen.height}`} />
              <InfoRow label="Доступная область" value={`${browserData.screen.availWidth}×${browserData.screen.availHeight}`} />
              <InfoRow label="Глубина цвета" value={`${browserData.screen.colorDepth} бит`} />
              <InfoRow label="Pixel Ratio" value={browserData.screen.devicePixelRatio.toString()} />
            </div>
          </InfoCard>

          {/* Viewport */}
          <InfoCard title="Окно браузера">
            <div className="space-y-1">
              <InfoRow label="Размер" value={`${browserData.viewport.width}×${browserData.viewport.height}`} />
              <InfoRow label="Соотношение" value={`${(browserData.viewport.width / browserData.viewport.height).toFixed(2)}:1`} />
            </div>
          </InfoCard>

          {/* Сеть */}
          <InfoCard title="Сетевое подключение">
            <div className="space-y-1">
              <div className="flex justify-between items-center py-2">
                <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Статус:</span>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${browserData.network.online ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className={`font-mono text-sm ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    {browserData.network.online ? 'Онлайн' : 'Офлайн'}
                  </span>
                </div>
              </div>
              {browserData.network.connection && (
                <>
                  <InfoRow label="Тип соединения" value={browserData.network.connection.effectiveType} />
                  <InfoRow label="Скорость" value={`${browserData.network.connection.downlink} Мбит/с`} />
                  <InfoRow label="Задержка" value={`${browserData.network.connection.rtt} мс`} />
                </>
              )}
            </div>
          </InfoCard>

          {/* Язык и регион */}
          <InfoCard title="Язык и регион">
            <div className="space-y-1">
              <InfoRow label="Основной язык" value={browserData.language.primary} />
              <InfoRow label="Часовой пояс" value={browserData.timezone.name} />
              <InfoRow label="Смещение UTC" value={`${browserData.timezone.offset > 0 ? '-' : '+'}${Math.abs(browserData.timezone.offset / 60)} ч`} />
            </div>
          </InfoCard>

          {/* Поддерживаемые языки */}
          <InfoCard title="Поддерживаемые языки">
            <div className="space-y-1">
              {browserData.language.supported.slice(0, 5).map((lang, index) => (
                <InfoRow key={index} label={`Язык ${index + 1}`} value={lang} />
              ))}
              {browserData.language.supported.length > 5 && (
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  и еще {browserData.language.supported.length - 5} языков...
                </div>
              )}
            </div>
          </InfoCard>

          {/* Возможности браузера */}
          <InfoCard title="Возможности браузера">
            <div className="space-y-1">
              {Object.entries(browserData.features).map(([feature, supported]) => (
                <div key={feature} className="flex justify-between items-center py-1">
                  <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} capitalize`}>
                    {feature.replace(/([A-Z])/g, ' $1').toLowerCase()}:
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${supported ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className={`text-sm ${supported ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {supported ? 'Да' : 'Нет'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </InfoCard>
        </div>

        {/* User Agent */}
        <div className={`mt-8 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
          <h3 className={`text-lg font-semibold mb-4 flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            <Globe className="w-5 h-5" />
            <span>User Agent</span>
          </h3>
          <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} relative`}>
            <div className={`font-mono text-sm break-all ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
              {browserData.userAgent}
            </div>
            <button
              onClick={() => copyToClipboard(browserData.userAgent, 'userAgent')}
              className={`absolute top-2 right-2 p-2 rounded transition-colors ${
                copiedField === 'userAgent'
                  ? 'text-green-600 dark:text-green-400'
                  : theme === 'dark'
                    ? 'text-gray-400 hover:text-gray-200'
                    : 'text-gray-500 hover:text-gray-700'
              }`}
              title="Копировать User Agent"
            >
              {copiedField === 'userAgent' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
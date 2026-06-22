import { Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout/Layout'
import Home from '@/pages/Home'
import CategoryPage from '@/pages/CategoryPage'
import ProtectedRoute from '@/components/ProtectedRoute'

// Auth components
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import VerifyEmail from '@/pages/auth/VerifyEmail'
import ForgotPassword from '@/pages/auth/ForgotPassword'
import ResetPassword from '@/pages/auth/ResetPassword'
import Profile from '@/pages/auth/Profile'
import ChangePassword from '@/pages/auth/ChangePassword'
import Subscription from '@/pages/Subscription'
import Favorites from '@/pages/Favorites'
import History from '@/pages/History'
import PaymentResult from '@/pages/PaymentResult'

// Legal pages
import Privacy from '@/pages/legal/Privacy'
import Terms from '@/pages/legal/Terms'

// Admin components
import AdminLogin from '@/pages/admin/AdminLogin'
import AdminLayout from '@/pages/admin/AdminLayout'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminUsers from '@/pages/admin/AdminUsers'
import AdminUserDetail from '@/pages/admin/AdminUserDetail'
import AdminLogs from '@/pages/admin/AdminLogs'
import AdminSubscriptions from '@/pages/admin/AdminSubscriptions'
import AdminCategories from '@/pages/admin/AdminCategories'
import AdminTools from '@/pages/admin/AdminTools'
import ProtectedAdminRoute from '@/components/admin/ProtectedAdminRoute'

// Calculator components
import PercentageCalculator from '@/pages/calculators/PercentageCalculator'
import FractionsCalculator from '@/pages/calculators/FractionsCalculator'
import AverageCalculator from '@/pages/calculators/AverageCalculator'
import CreditCalculator from '@/pages/calculators/CreditCalculator'
import AreaCalculator from '@/pages/calculators/AreaCalculator'
import SalaryCalculator from '@/pages/calculators/SalaryCalculator'
import VATCalculator from '@/pages/calculators/VATCalculator'
import TimeCalculator from '@/pages/calculators/TimeCalculator'
import Calculator from '@/pages/calculators/Calculator'

// Health components
import BMICalculator from '@/pages/health/BMICalculator'
import AgeCalculator from '@/pages/health/AgeCalculator'
import CaloriesCalculator from '@/pages/health/CaloriesCalculator'
import PulseCalculator from '@/pages/health/PulseCalculator'
import SleepCalculator from '@/pages/health/SleepCalculator'
import WaterCalculator from '@/pages/health/WaterCalculator'

// Converter components
import TemperatureConverter from '@/pages/converters/TemperatureConverter'
import UnitsConverter from '@/pages/converters/UnitsConverter'
import CurrencyConverter from '@/pages/converters/CurrencyConverter'
import SpeedConverter from '@/pages/converters/SpeedConverter'
import PressureConverter from '@/pages/converters/PressureConverter'
import TimeZoneConverter from '@/pages/converters/TimeZoneConverter'

// Text components
import PasswordGenerator from '@/pages/text/PasswordGenerator'
import CharacterCounter from '@/pages/text/CharacterCounter'
import NicknameGenerator from '@/pages/text/NicknameGenerator'
import WordCounter from '@/pages/text/WordCounter'
import TextFormatter from '@/pages/text/TextFormatter'
import TextCleaner from '@/pages/text/TextCleaner'

// Time components
import Timer from '@/pages/time/Timer'
import PomodoroTimer from '@/pages/time/PomodoroTimer'
import Stopwatch from '@/pages/time/Stopwatch'
import CountdownTimer from '@/pages/time/CountdownTimer'
import TaskPlanner from '@/pages/time/TaskPlanner'
import Reminders from '@/pages/time/Reminders'

// Internet components
import BrowserInfo from '@/pages/internet/BrowserInfo'
import SpeedTest from '@/pages/internet/SpeedTest'
import PingTest from '@/pages/internet/PingTest'
import IPInfo from '@/pages/internet/IPInfo'
import MicrophoneTest from '@/pages/internet/MicrophoneTest'
import CameraTest from '@/pages/internet/CameraTest'

// Test components
import TypingSpeedTest from '@/pages/tests/TypingSpeedTest'
import ReactionTest from '@/pages/tests/ReactionTest'
import HearingTest from '@/pages/tests/HearingTest'

// Education components
import PeriodicTable from '@/pages/education/PeriodicTable'
import MultiplicationTable from '@/pages/education/MultiplicationTable'
import ChemistryFormulas from '@/pages/education/ChemistryFormulas'
import MathFormulas from '@/pages/education/MathFormulas'
import PhysicsFormulas from '@/pages/education/PhysicsFormulas'

// Programming components
import HTMLTags from '@/pages/programming/HTMLTags'
import CSSProperties from '@/pages/programming/CSSProperties'
import JSMethods from '@/pages/programming/JSMethods'
import PythonMethods from '@/pages/programming/PythonMethods'
import JavaMethods from '@/pages/programming/JavaMethods'
import CppMethods from '@/pages/programming/CppMethods'
import CSharpMethods from '@/pages/programming/CSharpMethods'
import PhpMethods from '@/pages/programming/PhpMethods'
import RubyMethods from '@/pages/programming/RubyMethods'
import GoMethods from '@/pages/programming/GoMethods'
import RustMethods from '@/pages/programming/RustMethods'
import TypeScriptMethods from '@/pages/programming/TypeScriptMethods'
import KotlinMethods from '@/pages/programming/KotlinMethods'
import SwiftMethods from '@/pages/programming/SwiftMethods'

// File components
import FileSizeConverter from '@/pages/files/FileSizeConverter'
import FileWeightCalculator from '@/pages/files/FileWeightCalculator'
import ImageSizeChecker from '@/pages/files/ImageSizeChecker'

// Reference components
import RegionCodes from '@/pages/reference/RegionCodes'
import ClothingSizes from '@/pages/reference/ClothingSizes'
import TimeZonesReference from '@/pages/reference/TimeZonesReference'

// Coming soon component
import ComingSoon from '@/pages/ComingSoon'
import NotFound from '@/components/UI/NotFound'

function App() {
  return (
    <Routes>
      {/* Admin routes - без Layout */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<ProtectedAdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="users/:id" element={<AdminUserDetail />} />
          <Route path="subscriptions" element={<AdminSubscriptions />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="tools" element={<AdminTools />} />
          <Route path="logs" element={<AdminLogs />} />
        </Route>
      </Route>

      {/* Main app routes - с Layout */}
      <Route path="/*" element={
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
        
        {/* Legal pages */}
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        
        {/* Auth routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/subscription" element={<Subscription />} />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/favorites" element={
          <ProtectedRoute>
            <Favorites />
          </ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        } />
        <Route path="/change-password" element={
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        } />
        <Route path="/payment/result" element={<PaymentResult />} />
        
        {/* Category pages */}
        <Route path="/calculators" element={<CategoryPage categoryId="calculators" />} />
        <Route path="/converters" element={<CategoryPage categoryId="converters" />} />
        <Route path="/health" element={<CategoryPage categoryId="health" />} />
        <Route path="/time" element={<CategoryPage categoryId="time" />} />
        <Route path="/education" element={<CategoryPage categoryId="education" />} />
        <Route path="/programming" element={<CategoryPage categoryId="programming" />} />
        <Route path="/text" element={<CategoryPage categoryId="text" />} />
        <Route path="/internet" element={<CategoryPage categoryId="internet" />} />
        <Route path="/tests" element={<CategoryPage categoryId="tests" />} />
        <Route path="/files" element={<CategoryPage categoryId="files" />} />
        <Route path="/reference" element={<CategoryPage categoryId="reference" />} />
        
        {/* Calculator tools */}
        <Route path="/calculators/percentage" element={<PercentageCalculator />} />
        <Route path="/calculators/fractions" element={<FractionsCalculator />} />
        <Route path="/calculators/average" element={<AverageCalculator />} />
        <Route path="/calculators/area" element={<AreaCalculator />} />
        <Route path="/calculators/credit" element={<CreditCalculator />} />
        <Route path="/calculators/salary" element={<SalaryCalculator />} />
        <Route path="/calculators/vat" element={<VATCalculator />} />
        <Route path="/calculators/time-calc" element={<TimeCalculator />} />
        <Route path="/calculators/calculator" element={<Calculator />} />
        
        {/* Converter tools */}
        <Route path="/converters/currency" element={<CurrencyConverter />} />
        <Route path="/converters/units" element={<UnitsConverter />} />
        <Route path="/converters/temperature" element={<TemperatureConverter />} />
        <Route path="/converters/speed" element={<SpeedConverter />} />
        <Route path="/converters/pressure" element={<PressureConverter />} />
        <Route path="/converters/time-zones" element={<TimeZoneConverter />} />
        
        {/* Health tools */}
        <Route path="/health/bmi" element={<BMICalculator />} />
        <Route path="/health/calories" element={<CaloriesCalculator />} />
        <Route path="/health/age" element={<AgeCalculator />} />
        <Route path="/health/pulse" element={<PulseCalculator />} />
        <Route path="/health/sleep" element={<SleepCalculator />} />
        <Route path="/health/water" element={<WaterCalculator />} />
        
        {/* Time tools */}
        <Route path="/time/timer" element={<Timer />} />
        <Route path="/time/pomodoro" element={<PomodoroTimer />} />
        <Route path="/time/stopwatch" element={<Stopwatch />} />
        <Route path="/time/countdown" element={<CountdownTimer />} />
        <Route path="/time/planner" element={<TaskPlanner />} />
        <Route path="/time/reminders" element={<Reminders />} />
        
        {/* Education tools */}
        <Route path="/education/periodic-table" element={<PeriodicTable />} />
        <Route path="/education/multiplication-table" element={<MultiplicationTable />} />
        <Route path="/education/chemistry-formulas" element={<ChemistryFormulas />} />
        <Route path="/education/math-formulas" element={<MathFormulas />} />
        <Route path="/education/physics-formulas" element={<PhysicsFormulas />} />
        
        {/* Programming tools */}
        <Route path="/programming/html-tags" element={<HTMLTags />} />
        <Route path="/programming/css-properties" element={<CSSProperties />} />
        <Route path="/programming/js-methods" element={<JSMethods />} />
        <Route path="/programming/python-methods" element={<PythonMethods />} />
        <Route path="/programming/java-methods" element={<JavaMethods />} />
        <Route path="/programming/cpp-methods" element={<CppMethods />} />
        <Route path="/programming/csharp-methods" element={<CSharpMethods />} />
        <Route path="/programming/php-methods" element={<PhpMethods />} />
        <Route path="/programming/ruby-methods" element={<RubyMethods />} />
        <Route path="/programming/go-methods" element={<GoMethods />} />
        <Route path="/programming/rust-methods" element={<RustMethods />} />
        <Route path="/programming/typescript-methods" element={<TypeScriptMethods />} />
        <Route path="/programming/kotlin-methods" element={<KotlinMethods />} />
        <Route path="/programming/swift-methods" element={<SwiftMethods />} />
        
        {/* Text tools */}
        <Route path="/text/character-counter" element={<CharacterCounter />} />
        <Route path="/text/word-counter" element={<WordCounter />} />
        <Route path="/text/text-formatter" element={<TextFormatter />} />
        <Route path="/text/text-cleaner" element={<TextCleaner />} />
        <Route path="/text/nickname-generator" element={<NicknameGenerator />} />
        <Route path="/text/password-generator" element={<PasswordGenerator />} />
        
        {/* Internet tools */}
        <Route path="/internet/speed-test" element={<SpeedTest />} />
        <Route path="/internet/ping-test" element={<PingTest />} />
        <Route path="/internet/ip-info" element={<IPInfo />} />
        <Route path="/internet/browser-info" element={<BrowserInfo />} />
        <Route path="/internet/microphone-test" element={<MicrophoneTest />} />
        <Route path="/internet/camera-test" element={<CameraTest />} />
        
        {/* Test tools */}
        <Route path="/tests/typing-speed" element={<TypingSpeedTest />} />
        <Route path="/tests/reaction-test" element={<ReactionTest />} />
        <Route path="/tests/hearing-test" element={<HearingTest />} />
        
        {/* File tools */}
        <Route path="/files/file-size-converter" element={<FileSizeConverter />} />
        <Route path="/files/file-weight-calculator" element={<FileWeightCalculator />} />
        <Route path="/files/image-size-checker" element={<ImageSizeChecker />} />
        
        {/* Reference tools */}
        <Route path="/reference/region-codes" element={<RegionCodes />} />
        <Route path="/reference/clothing-sizes" element={<ClothingSizes />} />
        <Route path="/reference/time-zones" element={<TimeZonesReference />} />
        
        <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      } />
    </Routes>
  )
}

export default App
import { useState } from 'react'
import { ArrowLeft, Search, X, Atom } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useThemeStore } from '@/stores/useThemeStore'
import FavoriteButton from '@/components/FavoriteButton'

interface Element {
  number: number
  symbol: string
  name: string
  nameEn: string
  atomicMass: number
  category: string
  period: number
  group: number
  electronConfig: string
  density?: number
  meltingPoint?: number
  boilingPoint?: number
  discoveryYear?: number
  discoverer?: string
}

const ELEMENTS: Element[] = [
  { number: 1, symbol: 'H', name: 'Водород', nameEn: 'Hydrogen', atomicMass: 1.008, category: 'nonmetal', period: 1, group: 1, electronConfig: '1s¹', density: 0.00009, meltingPoint: -259, boilingPoint: -253, discoveryYear: 1766, discoverer: 'Кавендиш' },
  { number: 2, symbol: 'He', name: 'Гелий', nameEn: 'Helium', atomicMass: 4.003, category: 'noble-gas', period: 1, group: 18, electronConfig: '1s²', density: 0.0002, meltingPoint: -272, boilingPoint: -269, discoveryYear: 1895, discoverer: 'Рамзай' },
  { number: 3, symbol: 'Li', name: 'Литий', nameEn: 'Lithium', atomicMass: 6.941, category: 'alkali-metal', period: 2, group: 1, electronConfig: '[He] 2s¹', density: 0.53, meltingPoint: 181, boilingPoint: 1342, discoveryYear: 1817, discoverer: 'Арфведсон' },
  { number: 4, symbol: 'Be', name: 'Бериллий', nameEn: 'Beryllium', atomicMass: 9.012, category: 'alkaline-earth-metal', period: 2, group: 2, electronConfig: '[He] 2s²', density: 1.85, meltingPoint: 1287, boilingPoint: 2469, discoveryYear: 1798, discoverer: 'Воклен' },
  { number: 5, symbol: 'B', name: 'Бор', nameEn: 'Boron', atomicMass: 10.811, category: 'metalloid', period: 2, group: 13, electronConfig: '[He] 2s² 2p¹', density: 2.34, meltingPoint: 2077, boilingPoint: 4000, discoveryYear: 1808, discoverer: 'Дэви, Гей-Люссак' },
  { number: 6, symbol: 'C', name: 'Углерод', nameEn: 'Carbon', atomicMass: 12.011, category: 'nonmetal', period: 2, group: 14, electronConfig: '[He] 2s² 2p²', density: 2.27, meltingPoint: 3550, boilingPoint: 4027, discoveryYear: -3750, discoverer: 'Древние' },
  { number: 7, symbol: 'N', name: 'Азот', nameEn: 'Nitrogen', atomicMass: 14.007, category: 'nonmetal', period: 2, group: 15, electronConfig: '[He] 2s² 2p³', density: 0.0013, meltingPoint: -210, boilingPoint: -196, discoveryYear: 1772, discoverer: 'Резерфорд' },
  { number: 8, symbol: 'O', name: 'Кислород', nameEn: 'Oxygen', atomicMass: 15.999, category: 'nonmetal', period: 2, group: 16, electronConfig: '[He] 2s² 2p⁴', density: 0.0014, meltingPoint: -218, boilingPoint: -183, discoveryYear: 1774, discoverer: 'Пристли' },
  { number: 9, symbol: 'F', name: 'Фтор', nameEn: 'Fluorine', atomicMass: 18.998, category: 'halogen', period: 2, group: 17, electronConfig: '[He] 2s² 2p⁵', density: 0.0017, meltingPoint: -220, boilingPoint: -188, discoveryYear: 1886, discoverer: 'Муассан' },
  { number: 10, symbol: 'Ne', name: 'Неон', nameEn: 'Neon', atomicMass: 20.180, category: 'noble-gas', period: 2, group: 18, electronConfig: '[He] 2s² 2p⁶', density: 0.0009, meltingPoint: -249, boilingPoint: -246, discoveryYear: 1898, discoverer: 'Рамзай, Траверс' },
  { number: 11, symbol: 'Na', name: 'Натрий', nameEn: 'Sodium', atomicMass: 22.990, category: 'alkali-metal', period: 3, group: 1, electronConfig: '[Ne] 3s¹', density: 0.97, meltingPoint: 98, boilingPoint: 883, discoveryYear: 1807, discoverer: 'Дэви' },
  { number: 12, symbol: 'Mg', name: 'Магний', nameEn: 'Magnesium', atomicMass: 24.305, category: 'alkaline-earth-metal', period: 3, group: 2, electronConfig: '[Ne] 3s²', density: 1.74, meltingPoint: 650, boilingPoint: 1090, discoveryYear: 1808, discoverer: 'Дэви' },
  { number: 13, symbol: 'Al', name: 'Алюминий', nameEn: 'Aluminum', atomicMass: 26.982, category: 'post-transition-metal', period: 3, group: 13, electronConfig: '[Ne] 3s² 3p¹', density: 2.70, meltingPoint: 660, boilingPoint: 2519, discoveryYear: 1825, discoverer: 'Эрстед' },
  { number: 14, symbol: 'Si', name: 'Кремний', nameEn: 'Silicon', atomicMass: 28.086, category: 'metalloid', period: 3, group: 14, electronConfig: '[Ne] 3s² 3p²', density: 2.33, meltingPoint: 1414, boilingPoint: 3265, discoveryYear: 1824, discoverer: 'Берцелиус' },
  { number: 15, symbol: 'P', name: 'Фосфор', nameEn: 'Phosphorus', atomicMass: 30.974, category: 'nonmetal', period: 3, group: 15, electronConfig: '[Ne] 3s² 3p³', density: 1.82, meltingPoint: 44, boilingPoint: 280, discoveryYear: 1669, discoverer: 'Бранд' },
  { number: 16, symbol: 'S', name: 'Сера', nameEn: 'Sulfur', atomicMass: 32.065, category: 'nonmetal', period: 3, group: 16, electronConfig: '[Ne] 3s² 3p⁴', density: 2.07, meltingPoint: 115, boilingPoint: 445, discoveryYear: -2000, discoverer: 'Древние' },
  { number: 17, symbol: 'Cl', name: 'Хлор', nameEn: 'Chlorine', atomicMass: 35.453, category: 'halogen', period: 3, group: 17, electronConfig: '[Ne] 3s² 3p⁵', density: 0.003, meltingPoint: -102, boilingPoint: -34, discoveryYear: 1774, discoverer: 'Шееле' },
  { number: 18, symbol: 'Ar', name: 'Аргон', nameEn: 'Argon', atomicMass: 39.948, category: 'noble-gas', period: 3, group: 18, electronConfig: '[Ne] 3s² 3p⁶', density: 0.0018, meltingPoint: -189, boilingPoint: -186, discoveryYear: 1894, discoverer: 'Рэлей, Рамзай' },
  { number: 19, symbol: 'K', name: 'Калий', nameEn: 'Potassium', atomicMass: 39.098, category: 'alkali-metal', period: 4, group: 1, electronConfig: '[Ar] 4s¹', density: 0.86, meltingPoint: 64, boilingPoint: 759, discoveryYear: 1807, discoverer: 'Дэви' },
  { number: 20, symbol: 'Ca', name: 'Кальций', nameEn: 'Calcium', atomicMass: 40.078, category: 'alkaline-earth-metal', period: 4, group: 2, electronConfig: '[Ar] 4s²', density: 1.54, meltingPoint: 842, boilingPoint: 1484, discoveryYear: 1808, discoverer: 'Дэви' },
  { number: 21, symbol: 'Sc', name: 'Скандий', nameEn: 'Scandium', atomicMass: 44.956, category: 'transition-metal', period: 4, group: 3, electronConfig: '[Ar] 3d¹ 4s²', density: 2.99, meltingPoint: 1541, boilingPoint: 2836, discoveryYear: 1879, discoverer: 'Нильсон' },
  { number: 22, symbol: 'Ti', name: 'Титан', nameEn: 'Titanium', atomicMass: 47.867, category: 'transition-metal', period: 4, group: 4, electronConfig: '[Ar] 3d² 4s²', density: 4.54, meltingPoint: 1668, boilingPoint: 3287, discoveryYear: 1791, discoverer: 'Грегор' },
  { number: 23, symbol: 'V', name: 'Ванадий', nameEn: 'Vanadium', atomicMass: 50.942, category: 'transition-metal', period: 4, group: 5, electronConfig: '[Ar] 3d³ 4s²', density: 6.11, meltingPoint: 1910, boilingPoint: 3407, discoveryYear: 1801, discoverer: 'Дель Рио' },
  { number: 24, symbol: 'Cr', name: 'Хром', nameEn: 'Chromium', atomicMass: 51.996, category: 'transition-metal', period: 4, group: 6, electronConfig: '[Ar] 3d⁵ 4s¹', density: 7.19, meltingPoint: 1907, boilingPoint: 2671, discoveryYear: 1797, discoverer: 'Воклен' },
  { number: 25, symbol: 'Mn', name: 'Марганец', nameEn: 'Manganese', atomicMass: 54.938, category: 'transition-metal', period: 4, group: 7, electronConfig: '[Ar] 3d⁵ 4s²', density: 7.43, meltingPoint: 1246, boilingPoint: 2061, discoveryYear: 1774, discoverer: 'Ган' },
  { number: 26, symbol: 'Fe', name: 'Железо', nameEn: 'Iron', atomicMass: 55.845, category: 'transition-metal', period: 4, group: 8, electronConfig: '[Ar] 3d⁶ 4s²', density: 7.87, meltingPoint: 1538, boilingPoint: 2862, discoveryYear: -3500, discoverer: 'Древние' },
  { number: 27, symbol: 'Co', name: 'Кобальт', nameEn: 'Cobalt', atomicMass: 58.933, category: 'transition-metal', period: 4, group: 9, electronConfig: '[Ar] 3d⁷ 4s²', density: 8.90, meltingPoint: 1495, boilingPoint: 2927, discoveryYear: 1735, discoverer: 'Брандт' },
  { number: 28, symbol: 'Ni', name: 'Никель', nameEn: 'Nickel', atomicMass: 58.693, category: 'transition-metal', period: 4, group: 10, electronConfig: '[Ar] 3d⁸ 4s²', density: 8.91, meltingPoint: 1455, boilingPoint: 2913, discoveryYear: 1751, discoverer: 'Кронстедт' },
  { number: 29, symbol: 'Cu', name: 'Медь', nameEn: 'Copper', atomicMass: 63.546, category: 'transition-metal', period: 4, group: 11, electronConfig: '[Ar] 3d¹⁰ 4s¹', density: 8.96, meltingPoint: 1085, boilingPoint: 2562, discoveryYear: -9000, discoverer: 'Древние' },
  { number: 30, symbol: 'Zn', name: 'Цинк', nameEn: 'Zinc', atomicMass: 65.380, category: 'transition-metal', period: 4, group: 12, electronConfig: '[Ar] 3d¹⁰ 4s²', density: 7.13, meltingPoint: 420, boilingPoint: 907, discoveryYear: 1746, discoverer: 'Маргграф' },
  { number: 31, symbol: 'Ga', name: 'Галлий', nameEn: 'Gallium', atomicMass: 69.723, category: 'post-transition-metal', period: 4, group: 13, electronConfig: '[Ar] 3d¹⁰ 4s² 4p¹', density: 5.91, meltingPoint: 30, boilingPoint: 2204, discoveryYear: 1875, discoverer: 'Лекок де Буабодран' },
  { number: 32, symbol: 'Ge', name: 'Германий', nameEn: 'Germanium', atomicMass: 72.640, category: 'metalloid', period: 4, group: 14, electronConfig: '[Ar] 3d¹⁰ 4s² 4p²', density: 5.32, meltingPoint: 939, boilingPoint: 2833, discoveryYear: 1886, discoverer: 'Винклер' },
  { number: 33, symbol: 'As', name: 'Мышьяк', nameEn: 'Arsenic', atomicMass: 74.922, category: 'metalloid', period: 4, group: 15, electronConfig: '[Ar] 3d¹⁰ 4s² 4p³', density: 5.73, meltingPoint: 817, boilingPoint: 614, discoveryYear: 1250, discoverer: 'Альберт Великий' },
  { number: 34, symbol: 'Se', name: 'Селен', nameEn: 'Selenium', atomicMass: 78.960, category: 'nonmetal', period: 4, group: 16, electronConfig: '[Ar] 3d¹⁰ 4s² 4p⁴', density: 4.81, meltingPoint: 221, boilingPoint: 685, discoveryYear: 1817, discoverer: 'Берцелиус' },
  { number: 35, symbol: 'Br', name: 'Бром', nameEn: 'Bromine', atomicMass: 79.904, category: 'halogen', period: 4, group: 17, electronConfig: '[Ar] 3d¹⁰ 4s² 4p⁵', density: 3.12, meltingPoint: -7, boilingPoint: 59, discoveryYear: 1826, discoverer: 'Балар' },
  { number: 36, symbol: 'Kr', name: 'Криптон', nameEn: 'Krypton', atomicMass: 83.798, category: 'noble-gas', period: 4, group: 18, electronConfig: '[Ar] 3d¹⁰ 4s² 4p⁶', density: 0.0037, meltingPoint: -157, boilingPoint: -153, discoveryYear: 1898, discoverer: 'Рамзай, Траверс' },
  { number: 37, symbol: 'Rb', name: 'Рубидий', nameEn: 'Rubidium', atomicMass: 85.468, category: 'alkali-metal', period: 5, group: 1, electronConfig: '[Kr] 5s¹', density: 1.53, meltingPoint: 39, boilingPoint: 688, discoveryYear: 1861, discoverer: 'Бунзен, Кирхгоф' },
  { number: 38, symbol: 'Sr', name: 'Стронций', nameEn: 'Strontium', atomicMass: 87.620, category: 'alkaline-earth-metal', period: 5, group: 2, electronConfig: '[Kr] 5s²', density: 2.64, meltingPoint: 777, boilingPoint: 1382, discoveryYear: 1790, discoverer: 'Кроуфорд' },
  { number: 39, symbol: 'Y', name: 'Иттрий', nameEn: 'Yttrium', atomicMass: 88.906, category: 'transition-metal', period: 5, group: 3, electronConfig: '[Kr] 4d¹ 5s²', density: 4.47, meltingPoint: 1526, boilingPoint: 3345, discoveryYear: 1794, discoverer: 'Гадолин' },
  { number: 40, symbol: 'Zr', name: 'Цирконий', nameEn: 'Zirconium', atomicMass: 91.224, category: 'transition-metal', period: 5, group: 4, electronConfig: '[Kr] 4d² 5s²', density: 6.51, meltingPoint: 1855, boilingPoint: 4409, discoveryYear: 1789, discoverer: 'Клапрот' },
  { number: 41, symbol: 'Nb', name: 'Ниобий', nameEn: 'Niobium', atomicMass: 92.906, category: 'transition-metal', period: 5, group: 5, electronConfig: '[Kr] 4d⁴ 5s¹', density: 8.57, meltingPoint: 2477, boilingPoint: 4744, discoveryYear: 1801, discoverer: 'Хатчетт' },
  { number: 42, symbol: 'Mo', name: 'Молибден', nameEn: 'Molybdenum', atomicMass: 95.960, category: 'transition-metal', period: 5, group: 6, electronConfig: '[Kr] 4d⁵ 5s¹', density: 10.22, meltingPoint: 2623, boilingPoint: 4639, discoveryYear: 1778, discoverer: 'Шееле' },
  { number: 43, symbol: 'Tc', name: 'Технеций', nameEn: 'Technetium', atomicMass: 98, category: 'transition-metal', period: 5, group: 7, electronConfig: '[Kr] 4d⁵ 5s²', density: 11.5, meltingPoint: 2157, boilingPoint: 4265, discoveryYear: 1937, discoverer: 'Перье, Сегре' },
  { number: 44, symbol: 'Ru', name: 'Рутений', nameEn: 'Ruthenium', atomicMass: 101.070, category: 'transition-metal', period: 5, group: 8, electronConfig: '[Kr] 4d⁷ 5s¹', density: 12.37, meltingPoint: 2334, boilingPoint: 4150, discoveryYear: 1844, discoverer: 'Клаус' },
  { number: 45, symbol: 'Rh', name: 'Родий', nameEn: 'Rhodium', atomicMass: 102.906, category: 'transition-metal', period: 5, group: 9, electronConfig: '[Kr] 4d⁸ 5s¹', density: 12.41, meltingPoint: 1964, boilingPoint: 3695, discoveryYear: 1803, discoverer: 'Волластон' },
  { number: 46, symbol: 'Pd', name: 'Палладий', nameEn: 'Palladium', atomicMass: 106.420, category: 'transition-metal', period: 5, group: 10, electronConfig: '[Kr] 4d¹⁰', density: 12.02, meltingPoint: 1555, boilingPoint: 2963, discoveryYear: 1803, discoverer: 'Волластон' },
  { number: 47, symbol: 'Ag', name: 'Серебро', nameEn: 'Silver', atomicMass: 107.868, category: 'transition-metal', period: 5, group: 11, electronConfig: '[Kr] 4d¹⁰ 5s¹', density: 10.49, meltingPoint: 962, boilingPoint: 2162, discoveryYear: -5000, discoverer: 'Древние' },
  { number: 48, symbol: 'Cd', name: 'Кадмий', nameEn: 'Cadmium', atomicMass: 112.411, category: 'transition-metal', period: 5, group: 12, electronConfig: '[Kr] 4d¹⁰ 5s²', density: 8.65, meltingPoint: 321, boilingPoint: 767, discoveryYear: 1817, discoverer: 'Штромейер' },
  { number: 49, symbol: 'In', name: 'Индий', nameEn: 'Indium', atomicMass: 114.818, category: 'post-transition-metal', period: 5, group: 13, electronConfig: '[Kr] 4d¹⁰ 5s² 5p¹', density: 7.31, meltingPoint: 157, boilingPoint: 2072, discoveryYear: 1863, discoverer: 'Райх, Рихтер' },
  { number: 50, symbol: 'Sn', name: 'Олово', nameEn: 'Tin', atomicMass: 118.710, category: 'post-transition-metal', period: 5, group: 14, electronConfig: '[Kr] 4d¹⁰ 5s² 5p²', density: 7.31, meltingPoint: 232, boilingPoint: 2602, discoveryYear: -3500, discoverer: 'Древние' },
  { number: 51, symbol: 'Sb', name: 'Сурьма', nameEn: 'Antimony', atomicMass: 121.760, category: 'metalloid', period: 5, group: 15, electronConfig: '[Kr] 4d¹⁰ 5s² 5p³', density: 6.68, meltingPoint: 631, boilingPoint: 1587, discoveryYear: 1450, discoverer: 'Древние' },
  { number: 52, symbol: 'Te', name: 'Теллур', nameEn: 'Tellurium', atomicMass: 127.600, category: 'metalloid', period: 5, group: 16, electronConfig: '[Kr] 4d¹⁰ 5s² 5p⁴', density: 6.24, meltingPoint: 450, boilingPoint: 988, discoveryYear: 1783, discoverer: 'Мюллер фон Райхенштайн' },
  { number: 53, symbol: 'I', name: 'Иод', nameEn: 'Iodine', atomicMass: 126.904, category: 'halogen', period: 5, group: 17, electronConfig: '[Kr] 4d¹⁰ 5s² 5p⁵', density: 4.93, meltingPoint: 114, boilingPoint: 184, discoveryYear: 1811, discoverer: 'Куртуа' },
  { number: 54, symbol: 'Xe', name: 'Ксенон', nameEn: 'Xenon', atomicMass: 131.293, category: 'noble-gas', period: 5, group: 18, electronConfig: '[Kr] 4d¹⁰ 5s² 5p⁶', density: 0.0059, meltingPoint: -112, boilingPoint: -108, discoveryYear: 1898, discoverer: 'Рамзай, Траверс' },
  { number: 55, symbol: 'Cs', name: 'Цезий', nameEn: 'Cesium', atomicMass: 132.905, category: 'alkali-metal', period: 6, group: 1, electronConfig: '[Xe] 6s¹', density: 1.93, meltingPoint: 29, boilingPoint: 671, discoveryYear: 1860, discoverer: 'Бунзен, Кирхгоф' },
  { number: 56, symbol: 'Ba', name: 'Барий', nameEn: 'Barium', atomicMass: 137.327, category: 'alkaline-earth-metal', period: 6, group: 2, electronConfig: '[Xe] 6s²', density: 3.59, meltingPoint: 727, boilingPoint: 1897, discoveryYear: 1808, discoverer: 'Дэви' },
  { number: 57, symbol: 'La', name: 'Лантан', nameEn: 'Lanthanum', atomicMass: 138.905, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 5d¹ 6s²', density: 6.15, meltingPoint: 920, boilingPoint: 3464, discoveryYear: 1839, discoverer: 'Мосандер' },
  { number: 58, symbol: 'Ce', name: 'Церий', nameEn: 'Cerium', atomicMass: 140.116, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f¹ 5d¹ 6s²', density: 6.77, meltingPoint: 798, boilingPoint: 3443, discoveryYear: 1803, discoverer: 'Берцелиус, Хизингер' },
  { number: 59, symbol: 'Pr', name: 'Празеодим', nameEn: 'Praseodymium', atomicMass: 140.908, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f³ 6s²', density: 6.77, meltingPoint: 931, boilingPoint: 3520, discoveryYear: 1885, discoverer: 'Ауэр фон Вельсбах' },
  { number: 60, symbol: 'Nd', name: 'Неодим', nameEn: 'Neodymium', atomicMass: 144.242, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f⁴ 6s²', density: 7.01, meltingPoint: 1021, boilingPoint: 3074, discoveryYear: 1885, discoverer: 'Ауэр фон Вельсбах' },
  { number: 61, symbol: 'Pm', name: 'Прометий', nameEn: 'Promethium', atomicMass: 145, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f⁵ 6s²', density: 7.26, meltingPoint: 1042, boilingPoint: 3000, discoveryYear: 1945, discoverer: 'Маринский, Гленденин' },
  { number: 62, symbol: 'Sm', name: 'Самарий', nameEn: 'Samarium', atomicMass: 150.360, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f⁶ 6s²', density: 7.52, meltingPoint: 1074, boilingPoint: 1794, discoveryYear: 1879, discoverer: 'Лекок де Буабодран' },
  { number: 63, symbol: 'Eu', name: 'Европий', nameEn: 'Europium', atomicMass: 151.964, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f⁷ 6s²', density: 5.24, meltingPoint: 822, boilingPoint: 1596, discoveryYear: 1901, discoverer: 'Демарсе' },
  { number: 64, symbol: 'Gd', name: 'Гадолиний', nameEn: 'Gadolinium', atomicMass: 157.250, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f⁷ 5d¹ 6s²', density: 7.90, meltingPoint: 1313, boilingPoint: 3273, discoveryYear: 1880, discoverer: 'Мариньяк' },
  { number: 65, symbol: 'Tb', name: 'Тербий', nameEn: 'Terbium', atomicMass: 158.925, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f⁹ 6s²', density: 8.23, meltingPoint: 1356, boilingPoint: 3230, discoveryYear: 1843, discoverer: 'Мосандер' },
  { number: 66, symbol: 'Dy', name: 'Диспрозий', nameEn: 'Dysprosium', atomicMass: 162.500, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f¹⁰ 6s²', density: 8.55, meltingPoint: 1412, boilingPoint: 2567, discoveryYear: 1886, discoverer: 'Лекок де Буабодран' },
  { number: 67, symbol: 'Ho', name: 'Гольмий', nameEn: 'Holmium', atomicMass: 164.930, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f¹¹ 6s²', density: 8.80, meltingPoint: 1474, boilingPoint: 2700, discoveryYear: 1878, discoverer: 'Клеве' },
  { number: 68, symbol: 'Er', name: 'Эрбий', nameEn: 'Erbium', atomicMass: 167.259, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f¹² 6s²', density: 9.07, meltingPoint: 1529, boilingPoint: 2868, discoveryYear: 1843, discoverer: 'Мосандер' },
  { number: 69, symbol: 'Tm', name: 'Тулий', nameEn: 'Thulium', atomicMass: 168.934, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f¹³ 6s²', density: 9.32, meltingPoint: 1545, boilingPoint: 1950, discoveryYear: 1879, discoverer: 'Клеве' },
  { number: 70, symbol: 'Yb', name: 'Иттербий', nameEn: 'Ytterbium', atomicMass: 173.054, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f¹⁴ 6s²', density: 6.90, meltingPoint: 824, boilingPoint: 1196, discoveryYear: 1878, discoverer: 'Мариньяк' },
  { number: 71, symbol: 'Lu', name: 'Лютеций', nameEn: 'Lutetium', atomicMass: 174.967, category: 'lanthanide', period: 6, group: 3, electronConfig: '[Xe] 4f¹⁴ 5d¹ 6s²', density: 9.84, meltingPoint: 1663, boilingPoint: 3402, discoveryYear: 1907, discoverer: 'Урбен, Ауэр фон Вельсбах' },
  { number: 72, symbol: 'Hf', name: 'Гафний', nameEn: 'Hafnium', atomicMass: 178.490, category: 'transition-metal', period: 6, group: 4, electronConfig: '[Xe] 4f¹⁴ 5d² 6s²', density: 13.31, meltingPoint: 2233, boilingPoint: 4603, discoveryYear: 1923, discoverer: 'Костер, Хевеши' },
  { number: 73, symbol: 'Ta', name: 'Тантал', nameEn: 'Tantalum', atomicMass: 180.948, category: 'transition-metal', period: 6, group: 5, electronConfig: '[Xe] 4f¹⁴ 5d³ 6s²', density: 16.65, meltingPoint: 3017, boilingPoint: 5458, discoveryYear: 1802, discoverer: 'Экеберг' },
  { number: 74, symbol: 'W', name: 'Вольфрам', nameEn: 'Tungsten', atomicMass: 183.840, category: 'transition-metal', period: 6, group: 6, electronConfig: '[Xe] 4f¹⁴ 5d⁴ 6s²', density: 19.25, meltingPoint: 3422, boilingPoint: 5555, discoveryYear: 1783, discoverer: 'Братья Элуяр' },
  { number: 75, symbol: 'Re', name: 'Рений', nameEn: 'Rhenium', atomicMass: 186.207, category: 'transition-metal', period: 6, group: 7, electronConfig: '[Xe] 4f¹⁴ 5d⁵ 6s²', density: 21.02, meltingPoint: 3186, boilingPoint: 5596, discoveryYear: 1925, discoverer: 'Ноддак, Такке, Берг' },
  { number: 76, symbol: 'Os', name: 'Осмий', nameEn: 'Osmium', atomicMass: 190.230, category: 'transition-metal', period: 6, group: 8, electronConfig: '[Xe] 4f¹⁴ 5d⁶ 6s²', density: 22.59, meltingPoint: 3033, boilingPoint: 5012, discoveryYear: 1803, discoverer: 'Теннант' },
  { number: 77, symbol: 'Ir', name: 'Иридий', nameEn: 'Iridium', atomicMass: 192.217, category: 'transition-metal', period: 6, group: 9, electronConfig: '[Xe] 4f¹⁴ 5d⁷ 6s²', density: 22.56, meltingPoint: 2446, boilingPoint: 4428, discoveryYear: 1803, discoverer: 'Теннант' },
  { number: 78, symbol: 'Pt', name: 'Платина', nameEn: 'Platinum', atomicMass: 195.084, category: 'transition-metal', period: 6, group: 10, electronConfig: '[Xe] 4f¹⁴ 5d⁹ 6s¹', density: 21.45, meltingPoint: 1768, boilingPoint: 3825, discoveryYear: 1735, discoverer: 'Ульоа' },
  { number: 79, symbol: 'Au', name: 'Золото', nameEn: 'Gold', atomicMass: 196.967, category: 'transition-metal', period: 6, group: 11, electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', density: 19.32, meltingPoint: 1064, boilingPoint: 2856, discoveryYear: -6000, discoverer: 'Древние' },
  { number: 80, symbol: 'Hg', name: 'Ртуть', nameEn: 'Mercury', atomicMass: 200.590, category: 'transition-metal', period: 6, group: 12, electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s²', density: 13.53, meltingPoint: -39, boilingPoint: 357, discoveryYear: -1500, discoverer: 'Древние' },
  { number: 81, symbol: 'Tl', name: 'Таллий', nameEn: 'Thallium', atomicMass: 204.383, category: 'post-transition-metal', period: 6, group: 13, electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹', density: 11.85, meltingPoint: 304, boilingPoint: 1473, discoveryYear: 1861, discoverer: 'Крукс' },
  { number: 82, symbol: 'Pb', name: 'Свинец', nameEn: 'Lead', atomicMass: 207.200, category: 'post-transition-metal', period: 6, group: 14, electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²', density: 11.34, meltingPoint: 327, boilingPoint: 1749, discoveryYear: -7000, discoverer: 'Древние' },
  { number: 83, symbol: 'Bi', name: 'Висмут', nameEn: 'Bismuth', atomicMass: 208.980, category: 'post-transition-metal', period: 6, group: 15, electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³', density: 9.78, meltingPoint: 271, boilingPoint: 1564, discoveryYear: 1753, discoverer: 'Жоффруа' },
  { number: 84, symbol: 'Po', name: 'Полоний', nameEn: 'Polonium', atomicMass: 209, category: 'metalloid', period: 6, group: 16, electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴', density: 9.20, meltingPoint: 254, boilingPoint: 962, discoveryYear: 1898, discoverer: 'Кюри' },
  { number: 85, symbol: 'At', name: 'Астат', nameEn: 'Astatine', atomicMass: 210, category: 'halogen', period: 6, group: 17, electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵', density: 7.0, meltingPoint: 302, boilingPoint: 337, discoveryYear: 1940, discoverer: 'Корсон, Маккензи, Сегре' },
  { number: 86, symbol: 'Rn', name: 'Радон', nameEn: 'Radon', atomicMass: 222, category: 'noble-gas', period: 6, group: 18, electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶', density: 0.00973, meltingPoint: -71, boilingPoint: -62, discoveryYear: 1900, discoverer: 'Дорн' },
  { number: 87, symbol: 'Fr', name: 'Франций', nameEn: 'Francium', atomicMass: 223, category: 'alkali-metal', period: 7, group: 1, electronConfig: '[Rn] 7s¹', density: 1.87, meltingPoint: 27, boilingPoint: 677, discoveryYear: 1939, discoverer: 'Перей' },
  { number: 88, symbol: 'Ra', name: 'Радий', nameEn: 'Radium', atomicMass: 226, category: 'alkaline-earth-metal', period: 7, group: 2, electronConfig: '[Rn] 7s²', density: 5.5, meltingPoint: 700, boilingPoint: 1737, discoveryYear: 1898, discoverer: 'Кюри' },
  { number: 89, symbol: 'Ac', name: 'Актиний', nameEn: 'Actinium', atomicMass: 227, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 6d¹ 7s²', density: 10.07, meltingPoint: 1051, boilingPoint: 3198, discoveryYear: 1899, discoverer: 'Дебьерн' },
  { number: 90, symbol: 'Th', name: 'Торий', nameEn: 'Thorium', atomicMass: 232.038, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 6d² 7s²', density: 11.72, meltingPoint: 1750, boilingPoint: 4788, discoveryYear: 1828, discoverer: 'Берцелиус' },
  { number: 91, symbol: 'Pa', name: 'Протактиний', nameEn: 'Protactinium', atomicMass: 231.036, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f² 6d¹ 7s²', density: 15.37, meltingPoint: 1572, boilingPoint: 4027, discoveryYear: 1913, discoverer: 'Фаянс, Гёринг' },
  { number: 92, symbol: 'U', name: 'Уран', nameEn: 'Uranium', atomicMass: 238.029, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f³ 6d¹ 7s²', density: 19.05, meltingPoint: 1135, boilingPoint: 4131, discoveryYear: 1789, discoverer: 'Клапрот' },
  { number: 93, symbol: 'Np', name: 'Нептуний', nameEn: 'Neptunium', atomicMass: 237, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f⁴ 6d¹ 7s²', density: 20.45, meltingPoint: 644, boilingPoint: 4000, discoveryYear: 1940, discoverer: 'Макмиллан, Абельсон' },
  { number: 94, symbol: 'Pu', name: 'Плутоний', nameEn: 'Plutonium', atomicMass: 244, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f⁶ 7s²', density: 19.84, meltingPoint: 640, boilingPoint: 3228, discoveryYear: 1940, discoverer: 'Сиборг' },
  { number: 95, symbol: 'Am', name: 'Америций', nameEn: 'Americium', atomicMass: 243, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f⁷ 7s²', density: 13.69, meltingPoint: 1176, boilingPoint: 2607, discoveryYear: 1944, discoverer: 'Сиборг' },
  { number: 96, symbol: 'Cm', name: 'Кюрий', nameEn: 'Curium', atomicMass: 247, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f⁷ 6d¹ 7s²', density: 13.51, meltingPoint: 1345, boilingPoint: 3110, discoveryYear: 1944, discoverer: 'Сиборг' },
  { number: 97, symbol: 'Bk', name: 'Берклий', nameEn: 'Berkelium', atomicMass: 247, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f⁹ 7s²', density: 14.79, meltingPoint: 1050, boilingPoint: 2900, discoveryYear: 1949, discoverer: 'Сиборг' },
  { number: 98, symbol: 'Cf', name: 'Калифорний', nameEn: 'Californium', atomicMass: 251, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f¹⁰ 7s²', density: 15.1, meltingPoint: 900, boilingPoint: 1470, discoveryYear: 1950, discoverer: 'Сиборг' },
  { number: 99, symbol: 'Es', name: 'Эйнштейний', nameEn: 'Einsteinium', atomicMass: 252, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f¹¹ 7s²', density: 8.84, meltingPoint: 860, boilingPoint: 996, discoveryYear: 1952, discoverer: 'Гиорсо' },
  { number: 100, symbol: 'Fm', name: 'Фермий', nameEn: 'Fermium', atomicMass: 257, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f¹² 7s²', density: 9.7, discoveryYear: 1952, discoverer: 'Гиорсо' },
  { number: 101, symbol: 'Md', name: 'Менделевий', nameEn: 'Mendelevium', atomicMass: 258, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f¹³ 7s²', discoveryYear: 1955, discoverer: 'Гиорсо' },
  { number: 102, symbol: 'No', name: 'Нобелий', nameEn: 'Nobelium', atomicMass: 259, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f¹⁴ 7s²', discoveryYear: 1958, discoverer: 'Гиорсо' },
  { number: 103, symbol: 'Lr', name: 'Лоуренсий', nameEn: 'Lawrencium', atomicMass: 266, category: 'actinide', period: 7, group: 3, electronConfig: '[Rn] 5f¹⁴ 7s² 7p¹', discoveryYear: 1961, discoverer: 'Гиорсо' },
  { number: 104, symbol: 'Rf', name: 'Резерфордий', nameEn: 'Rutherfordium', atomicMass: 267, category: 'transition-metal', period: 7, group: 4, electronConfig: '[Rn] 5f¹⁴ 6d² 7s²', discoveryYear: 1964, discoverer: 'Флёров' },
  { number: 105, symbol: 'Db', name: 'Дубний', nameEn: 'Dubnium', atomicMass: 268, category: 'transition-metal', period: 7, group: 5, electronConfig: '[Rn] 5f¹⁴ 6d³ 7s²', discoveryYear: 1967, discoverer: 'Флёров' },
  { number: 106, symbol: 'Sg', name: 'Сиборгий', nameEn: 'Seaborgium', atomicMass: 269, category: 'transition-metal', period: 7, group: 6, electronConfig: '[Rn] 5f¹⁴ 6d⁴ 7s²', discoveryYear: 1974, discoverer: 'Гиорсо' },
  { number: 107, symbol: 'Bh', name: 'Борий', nameEn: 'Bohrium', atomicMass: 270, category: 'transition-metal', period: 7, group: 7, electronConfig: '[Rn] 5f¹⁴ 6d⁵ 7s²', discoveryYear: 1981, discoverer: 'Армбрустер, Мюнценберг' },
  { number: 108, symbol: 'Hs', name: 'Хассий', nameEn: 'Hassium', atomicMass: 277, category: 'transition-metal', period: 7, group: 8, electronConfig: '[Rn] 5f¹⁴ 6d⁶ 7s²', discoveryYear: 1984, discoverer: 'Армбрустер, Мюнценберг' },
  { number: 109, symbol: 'Mt', name: 'Мейтнерий', nameEn: 'Meitnerium', atomicMass: 278, category: 'transition-metal', period: 7, group: 9, electronConfig: '[Rn] 5f¹⁴ 6d⁷ 7s²', discoveryYear: 1982, discoverer: 'Армбрустер, Мюнценберг' },
  { number: 110, symbol: 'Ds', name: 'Дармштадтий', nameEn: 'Darmstadtium', atomicMass: 281, category: 'transition-metal', period: 7, group: 10, electronConfig: '[Rn] 5f¹⁴ 6d⁸ 7s²', discoveryYear: 1994, discoverer: 'Хофманн' },
  { number: 111, symbol: 'Rg', name: 'Рентгений', nameEn: 'Roentgenium', atomicMass: 282, category: 'transition-metal', period: 7, group: 11, electronConfig: '[Rn] 5f¹⁴ 6d⁹ 7s²', discoveryYear: 1994, discoverer: 'Хофманн' },
  { number: 112, symbol: 'Cn', name: 'Коперниций', nameEn: 'Copernicium', atomicMass: 285, category: 'transition-metal', period: 7, group: 12, electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s²', discoveryYear: 1996, discoverer: 'Хофманн' },
  { number: 113, symbol: 'Nh', name: 'Нихоний', nameEn: 'Nihonium', atomicMass: 286, category: 'post-transition-metal', period: 7, group: 13, electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹', discoveryYear: 2004, discoverer: 'Морита' },
  { number: 114, symbol: 'Fl', name: 'Флеровий', nameEn: 'Flerovium', atomicMass: 289, category: 'post-transition-metal', period: 7, group: 14, electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²', discoveryYear: 1999, discoverer: 'Оганесян' },
  { number: 115, symbol: 'Mc', name: 'Московий', nameEn: 'Moscovium', atomicMass: 290, category: 'post-transition-metal', period: 7, group: 15, electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³', discoveryYear: 2003, discoverer: 'Оганесян' },
  { number: 116, symbol: 'Lv', name: 'Ливерморий', nameEn: 'Livermorium', atomicMass: 293, category: 'post-transition-metal', period: 7, group: 16, electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴', discoveryYear: 2000, discoverer: 'Оганесян' },
  { number: 117, symbol: 'Ts', name: 'Теннессин', nameEn: 'Tennessine', atomicMass: 294, category: 'halogen', period: 7, group: 17, electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵', discoveryYear: 2010, discoverer: 'Оганесян' },
  { number: 118, symbol: 'Og', name: 'Оганесон', nameEn: 'Oganesson', atomicMass: 294, category: 'noble-gas', period: 7, group: 18, electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶', discoveryYear: 2002, discoverer: 'Оганесян' },
]

const CATEGORY_COLORS = {
  'alkali-metal': 'bg-red-500',
  'alkaline-earth-metal': 'bg-orange-500',
  'transition-metal': 'bg-yellow-500',
  'post-transition-metal': 'bg-green-500',
  'metalloid': 'bg-teal-500',
  'nonmetal': 'bg-blue-500',
  'halogen': 'bg-purple-500',
  'noble-gas': 'bg-pink-500',
  'lanthanide': 'bg-indigo-500',
  'actinide': 'bg-gray-500'
}

const CATEGORY_NAMES = {
  'alkali-metal': 'Щелочные металлы',
  'alkaline-earth-metal': 'Щелочноземельные металлы',
  'transition-metal': 'Переходные металлы',
  'post-transition-metal': 'Постпереходные металлы',
  'metalloid': 'Металлоиды',
  'nonmetal': 'Неметаллы',
  'halogen': 'Галогены',
  'noble-gas': 'Благородные газы',
  'lanthanide': 'Лантаноиды',
  'actinide': 'Актиноиды'
}

export default function PeriodicTable() {
  const { theme } = useThemeStore()
  const [selectedElement, setSelectedElement] = useState<Element | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [highlightCategory, setHighlightCategory] = useState<string | null>(null)

  const filteredElements = ELEMENTS.filter(element =>
    element.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    element.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    element.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
    element.number.toString().includes(searchQuery)
  )

  const getElementPosition = (element: Element) => {
    // Упрощенное позиционирование для демонстрации
    const row = element.period
    let col = element.group
    
    // Корректировка для некоторых групп
    if (element.group >= 13) {
      col = element.group - 10
    }
    
    return { row, col }
  }

  const ElementCard = ({ element }: { element: Element }) => {
    const isHighlighted = highlightCategory === element.category
    const isSearchMatch = filteredElements.includes(element) && searchQuery !== ''
    
    return (
      <div
        onClick={() => setSelectedElement(element)}
        className={`
          relative cursor-pointer border-2 rounded-lg p-2 text-center transition-all duration-200 hover:scale-105
          ${theme === 'dark' ? 'bg-gray-800 border-gray-600 hover:border-gray-400' : 'bg-white border-gray-300 hover:border-gray-500'}
          ${isHighlighted ? 'ring-2 ring-yellow-400' : ''}
          ${isSearchMatch ? 'ring-2 ring-blue-400' : ''}
          ${selectedElement?.number === element.number ? 'ring-2 ring-primary-500' : ''}
        `}
      >
        <div className={`absolute top-0 left-0 w-full h-1 ${CATEGORY_COLORS[element.category as keyof typeof CATEGORY_COLORS]}`}></div>
        <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
          {element.number}
        </div>
        <div className={`text-lg font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
          {element.symbol}
        </div>
        <div className={`text-xs truncate ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
          {element.name}
        </div>
        <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
          {element.atomicMass.toFixed(3)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link 
          to="/education" 
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад к образованию</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="flex-1"></div>
        <div className="flex-1 text-center">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            Таблица Менделеева
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Периодическая система химических элементов
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <FavoriteButton
            toolId="periodic-table"
            toolName="Таблица Менделеева"
            category="education"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Поиск и фильтры */}
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6 mb-8`}>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по названию, символу или номеру..."
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                    theme === 'dark' 
                      ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${theme === 'dark' ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Легенда категорий */}
          <div className="mt-4">
            <h3 className={`text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Категории элементов:
            </h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(CATEGORY_NAMES).map(([category, name]) => (
                <button
                  key={category}
                  onClick={() => setHighlightCategory(highlightCategory === category ? null : category)}
                  className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm transition-colors ${
                    highlightCategory === category
                      ? 'bg-yellow-200 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      : theme === 'dark'
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full ${CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS]}`}></div>
                  <span>{name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Таблица элементов */}
          <div className="lg:col-span-3">
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Периодическая таблица
              </h3>
              
              {/* Упрощенная сетка элементов */}
              <div className="grid grid-cols-6 md:grid-cols-9 lg:grid-cols-12 gap-2">
                {ELEMENTS.map((element) => (
                  <ElementCard key={element.number} element={element} />
                ))}
              </div>

              {/* Результаты поиска */}
              {searchQuery && (
                <div className="mt-6">
                  <h4 className={`text-md font-medium mb-3 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    Результаты поиска ({filteredElements.length}):
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                    {filteredElements.map((element) => (
                      <ElementCard key={element.number} element={element} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Информация об элементе */}
          <div className="space-y-6">
            {selectedElement ? (
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    Информация об элементе
                  </h3>
                  <button
                    onClick={() => setSelectedElement(null)}
                    className={`p-1 rounded ${theme === 'dark' ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Основная информация */}
                  <div className="text-center">
                    <div className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                      {selectedElement.symbol}
                    </div>
                    <div className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      {selectedElement.name}
                    </div>
                    <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {selectedElement.nameEn}
                    </div>
                  </div>

                  {/* Свойства */}
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Атомный номер:</span>
                      <span className={`font-medium ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {selectedElement.number}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Атомная масса:</span>
                      <span className={`font-medium ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {selectedElement.atomicMass.toFixed(3)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Период:</span>
                      <span className={`font-medium ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {selectedElement.period}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Группа:</span>
                      <span className={`font-medium ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {selectedElement.group}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Категория:</span>
                      <span className={`font-medium ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                        {CATEGORY_NAMES[selectedElement.category as keyof typeof CATEGORY_NAMES]}
                      </span>
                    </div>
                  </div>

                  {/* Электронная конфигурация */}
                  <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <div className={`text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Электронная конфигурация:
                    </div>
                    <div className={`font-mono ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                      {selectedElement.electronConfig}
                    </div>
                  </div>

                  {/* Физические свойства */}
                  {(selectedElement.density || selectedElement.meltingPoint || selectedElement.boilingPoint) && (
                    <div>
                      <h4 className={`text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Физические свойства:
                      </h4>
                      <div className="space-y-1 text-sm">
                        {selectedElement.density && (
                          <div className="flex justify-between">
                            <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Плотность:</span>
                            <span className={`${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                              {selectedElement.density} г/см³
                            </span>
                          </div>
                        )}
                        {selectedElement.meltingPoint && (
                          <div className="flex justify-between">
                            <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Т. плавления:</span>
                            <span className={`${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                              {selectedElement.meltingPoint}°C
                            </span>
                          </div>
                        )}
                        {selectedElement.boilingPoint && (
                          <div className="flex justify-between">
                            <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Т. кипения:</span>
                            <span className={`${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                              {selectedElement.boilingPoint}°C
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* История открытия */}
                  {(selectedElement.discoveryYear || selectedElement.discoverer) && (
                    <div>
                      <h4 className={`text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        История открытия:
                      </h4>
                      <div className="space-y-1 text-sm">
                        {selectedElement.discoveryYear && (
                          <div className="flex justify-between">
                            <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Год:</span>
                            <span className={`${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                              {selectedElement.discoveryYear > 0 ? selectedElement.discoveryYear : 'До н.э.'}
                            </span>
                          </div>
                        )}
                        {selectedElement.discoverer && (
                          <div className="flex justify-between">
                            <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Открыл:</span>
                            <span className={`${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                              {selectedElement.discoverer}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  <Atom className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Нажмите на элемент чтобы увидеть подробную информацию</p>
                </div>
              </div>
            )}

            {/* Справочная информация */}
            <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                О таблице Менделеева
              </h3>
              <div className={`space-y-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                <p>
                  Периодическая система химических элементов была открыта Д.И. Менделеевым в 1869 году.
                </p>
                <p>
                  Элементы расположены по возрастанию атомного номера и объединены в периоды и группы.
                </p>
                <p>
                  Свойства элементов периодически повторяются в зависимости от их положения в таблице.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
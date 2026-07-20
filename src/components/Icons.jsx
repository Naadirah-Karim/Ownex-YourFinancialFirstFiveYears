import { Home, Car, ShoppingBag, CreditCard, PiggyBank, Target, Lightbulb, TriangleAlert, CheckCircle, Info, PieChart, Map, FlaskConical, BookOpen, User, PenSquare, LogOut, ArrowRight, ArrowLeft, ChevronDown, ChevronUp, BarChart3, Compass, Flag, HouseIcon, Globe, Book, Tag, Clock, Search, Circle, CheckCircle2, Loader, Shield, Star, X, Eye, EyeOff, Settings, RefreshCw,
} from "lucide-react";
//All icons use lucide-react

const DEFAULT_SIZE = 16

// Category + spend icons 
export const IconHome = ({ size = DEFAULT_SIZE, className }) => <Home size={size} className={className} />
export const IconCar = ({ size = DEFAULT_SIZE, className }) => <Car size={size} className={className} />
export const IconLifestyle = ({ size = DEFAULT_SIZE, className }) => <ShoppingBag size={size} className={className} />
export const IconDebt = ({ size = DEFAULT_SIZE, className }) => <CreditCard size={size} className={className} />
export const IconSavings = ({ size = DEFAULT_SIZE, className }) => <PiggyBank size={size} className={className} />

// Status + nudge icons 
export const IconTarget = ({ size = DEFAULT_SIZE, className }) => <Target size={size} className={className} />
export const IconBulb = ({ size = DEFAULT_SIZE, className }) => <Lightbulb size={size} className={className} />
export const IconWarning = ({ size = DEFAULT_SIZE, className }) => <TriangleAlert size={size} className={className} />
export const IconCheck = ({ size = DEFAULT_SIZE, className }) => <CheckCircle size={size} className={className} />
export const IconInfo = ({ size = DEFAULT_SIZE, className }) => <Info  size={size} className={className} />

// Navigation + action icons
export const IconDashboard = ({ size = DEFAULT_SIZE, className }) => <PieChart size={size} className={className} />
export const IconTrack = ({ size = DEFAULT_SIZE, className }) => <Map size={size} className={className} />
export const IconLab = ({ size = DEFAULT_SIZE, className }) => <FlaskConical size={size} className={className} />
export const IconLearn = ({ size = DEFAULT_SIZE, className }) => <BookOpen size={size} className={className} />
export const IconProfile = ({ size = DEFAULT_SIZE, className }) => <User size={size} className={className} />
export const IconEdit = ({ size = DEFAULT_SIZE, className }) => <PenSquare size={size} className={className} />
export const IconLogout = ({ size = DEFAULT_SIZE, className }) => <LogOut size={size} className={className} />
export const IconArrowRight = ({ size = DEFAULT_SIZE, className }) => <ArrowRight size={size} className={className} />
export const IconArrowLeft = ({ size = DEFAULT_SIZE, className }) => <ArrowLeft size={size} className={className} />
export const IconChevronDown = ({ size = DEFAULT_SIZE, className }) => <ChevronDown size={size} className={className} />
export const IconChevronUp = ({ size = DEFAULT_SIZE, className }) => <ChevronUp size={size} className={className} />

// Landing page + pillar icons 
export const IconChart = ({ size = DEFAULT_SIZE, className }) => <BarChart3 size={size} className={className} />
export const IconCompass = ({ size = DEFAULT_SIZE, className }) => <Compass size={size} className={className} />
export const IconFlask = ({ size = DEFAULT_SIZE, className }) => <FlaskConical size={size} className={className} />
export const IconFlag = ({ size = DEFAULT_SIZE, className }) => <Flag size={size} className={className} />

// Simulation lab page icons 
export const IconHouse = ({ size = DEFAULT_SIZE, className }) => <Home size={size} className={className} />
export const IconGlobe = ({ size = DEFAULT_SIZE, className }) => <Globe size={size} className={className} />
export const IconBook = ({ size = DEFAULT_SIZE, className }) => <Book size={size} className={className} />

// Learn Hub page icons
export const IconTag  = ({ size = DEFAULT_SIZE, className }) => <Tag size={size} className={className} />
export const IconClock = ({ size = DEFAULT_SIZE, className }) => <Clock size={size} className={className} />
export const IconBookOpen = ({ size = DEFAULT_SIZE, className }) => <BookOpen size={size} className={className} />
export const IconSearch = ({ size = DEFAULT_SIZE, className }) => <Search size={size} className={className} />

// Strategy track page icons
export const IconCircle = ({ size = DEFAULT_SIZE, className }) => <Circle size={size} className={className} />
export const IconCircleDot = ({ size = DEFAULT_SIZE, className }) => <Loader size={size} className={className} />
export const IconCircleCheck = ({ size = DEFAULT_SIZE, className }) => <CheckCircle2 size={size} className={className} />

// Password toggle icons
export const IconEye = ({ size = DEFAULT_SIZE, className }) => <Eye size={size} className={className} />
export const IconEyeOff = ({ size = DEFAULT_SIZE, className }) => <EyeOff size={size} className={className} />

// Navbar dropdown icons 
export const IconSettings = ({ size = DEFAULT_SIZE, className }) => <Settings size={size} className={className} />
export const IconRefresh = ({ size = DEFAULT_SIZE, className }) => <RefreshCw size={size} className={className} />

// Misc
export const IconShield = ({ size = DEFAULT_SIZE, className }) => <Shield size={size} className={className} />
export const IconStar = ({ size = DEFAULT_SIZE, className }) => <Star size={size} className={className} />
export const IconClose = ({ size = DEFAULT_SIZE, className }) => <X size={size} className={className} />

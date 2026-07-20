import { createContext, useState, useEffect, useContext } from "react";

const AuthContext = createContext()

// Categorised Monthly Finances (Housing, Mobility, Lifestyle, Debt, Savings)
const DEFAULT_FINANCES = {
  grossMonthly: 45000,
  pensionPct: 7.5,
  medicalBeneficiaries: 1,
// rent/bond, rates, levies
  housing: 8000,
// car repayment, fuel, insurance, uber   
  mobility: 3000,
// groceries, eating out, entertainment, subscriptions        
  lifestyle: 4000,       
// student loans, credit cards, personal loans
  debtRepayments: 0,
// Goal balances   
  savingsGoals: 5000,    
// TFSA, RA top-up, deposit saving, emergency  
  emergencyFundBalance: 0,
  emergencyFundTarget: 3,
  depositSaved: 0,
  depositTarget: 150000,
  tfsaBalance: 0,
}

// Demo accounts as per PRD personas, now includes the monthly finance
const DEMO_USERS = [
  {
    username: "Lona",
    password: "12345",
    displayName: "Lona Khumalo",
    initials: "LK",
    email: "lona.khumalo@email.com",
    role: "Software Engineer",
    track: "First Property Path",
    trackId: "t1",
    finances: {
      grossMonthly: 55000,
      pensionPct: 7.5,
      medicalBeneficiaries: 1,
      housing: 9500,
      mobility: 4200,
      lifestyle: 6000,
      debtRepayments: 0,
      savingsGoals: 8500,
      emergencyFundBalance: 45000,
      emergencyFundTarget: 3,
      depositSaved: 45000,
      depositTarget: 150000,
      tfsaBalance: 12000,
    },
  },
  {
    username: "Yusuf",
    password: "12345",
    displayName: "Yusuf Patel",
    initials: "YP",
    email: "yusuf.patel@email.com",
    role: "Medical Consultant",
    track: "Aggressive Global Investor",
    trackId: "t3",
    finances: {
      grossMonthly: 120000,
      pensionPct: 10,
      medicalBeneficiaries: 2,
      housing: 18000,
      mobility: 9000,
      lifestyle: 14000,
      debtRepayments: 0,
      savingsGoals: 25000,
      emergencyFundBalance: 180000,
      emergencyFundTarget: 4,
      depositSaved: 0,
      depositTarget: 0,
      tfsaBalance: 36000,
    },
  },
  {
    username: "Ethan",
    password: "12345",
    displayName: "Ethan Maxwell",
    initials: "EM",
    email: "ethan.maxwell@email.com",
    role: "Corporate Lawyer",
    track: "Balanced Lifestyle & Investing",
    trackId: "t2",
    finances: {
      grossMonthly: 85000,
      pensionPct: 7.5,
      medicalBeneficiaries: 1,
      housing: 14000,
      mobility: 6500,
      lifestyle: 9000,
      debtRepayments: 8000,
      savingsGoals: 12000,
      emergencyFundBalance: 65000,
      emergencyFundTarget: 3,
      depositSaved: 0,
      depositTarget: 0,
      tfsaBalance: 18000,
    },
  },
]

export function AuthProvider({ children }) {
  const [authStatus, setAuthStatus] = useState("unknown")
  const [user, setUser] = useState(null)

  useEffect(() => {
    const isAuthed = localStorage.getItem("ownex_isAuthed") === "true"
    const storedUser = localStorage.getItem("ownex_user")
    if (isAuthed && storedUser) {
      setUser(JSON.parse(storedUser))
      setAuthStatus("authed")
    } else {
      setAuthStatus("guest")
    }
  }, [])

  function login(username, password) {
    const match = DEMO_USERS.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    )
    if (match) {
      const { password: _pw, ...safeUser } = match
      const persisted = localStorage.getItem(`ownex_finances_${safeUser.username}`)
      if (persisted) {
        safeUser.finances = { ...safeUser.finances, ...JSON.parse(persisted) }
      }
      setAuthStatus("authed")
      setUser(safeUser)
      localStorage.setItem("ownex_isAuthed", "true")
      localStorage.setItem("ownex_user", JSON.stringify(safeUser))
      return { success: true }
    }
    return { success: false, error: "Invalid username or password. Try Lona / 12345." }
  }

  function logout() {
    setAuthStatus("guest")
    setUser(null)
    localStorage.removeItem("ownex_isAuthed")
    localStorage.removeItem("ownex_user")
  }

  function updateUser(updates) {
    const updated = { ...user, ...updates }
    setUser(updated)
    localStorage.setItem("ownex_user", JSON.stringify(updated))
  }

  function updateFinances(financialUpdates) {
    const updatedFinances = { ...user.finances, ...financialUpdates }
    const updated = { ...user, finances: updatedFinances }
    setUser(updated)
    localStorage.setItem("ownex_user", JSON.stringify(updated))
    localStorage.setItem(`ownex_finances_${user.username}`, JSON.stringify(updatedFinances))
  }

  return (
    <AuthContext.Provider value={{ authStatus, user, login, logout, updateUser, updateFinances }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

export default AuthContext;

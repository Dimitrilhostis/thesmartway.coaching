'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function Field(props: React.InputHTMLAttributes<HTMLInputElement>) {
    const [showPassword, setShowPassword] = useState(false)
    const isPassword = props.type === 'password'

    const input = (
      <input
      {...props}
        type={isPassword ? (showPassword ? 'text' : 'password') : props.type}
        className="
          w-full
          rounded-2xl
          bg-white/[0.03]
          border border-border
          text-cream
          placeholder:text-dim
          px-4 py-3
          text-m
          backdrop-blur-md
          shadow-glass-sm
          transition-all
          outline-none
  
          hover:bg-white/[0.05]
          hover:border-border-light
  
          focus:bg-white/[0.06]
          focus:border-accent/40
          focus:shadow-[0_0_0_1px_rgba(123,175,110,0.25)]
        "
      />
    )

    if (!isPassword) return input

    return (
      <div className="relative w-full">
        {input}
        <button
          type="button"
          onClick={() => setShowPassword(value => !value)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-cream transition-colors"
          aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    )
  }
  

  export function TextArea(props: React.InputHTMLAttributes<HTMLInputElement>) {
    return (
      <input
      {...props}
        className="
          w-full
          rounded-2xl
          bg-white/[0.03]
          border border-border
          text-cream
          placeholder:text-dim
          px-4 py-3
          text-m
          backdrop-blur-md
          shadow-glass-sm
          transition-all
          outline-none
  
          hover:bg-white/[0.05]
          hover:border-border-light
  
          focus:bg-white/[0.06]
          focus:border-accent/40
          focus:shadow-[0_0_0_1px_rgba(123,175,110,0.25)]
        "
      />
    )
  }

  export function Title({ children }: any) {
    return (
      <h2 className="text-3xl md:text-4xl font-display leading-tight">
        {children}
      </h2>
    )
  }
  
  export function Text({ children }: { children: React.ReactNode }) {
    return (
      <p className="
        text-base md:text-lg
        font-light
        leading-[1.8]
        text-cream/80
        max-w-xl mx-auto
        tracking-wide
      ">
        {children}
      </p>
    )
  }
  

  export function Option({children, ...props}: React.InputHTMLAttributes<HTMLOptionElement>) {
    return (
      <option
        {...props}
        className="bg-[#07140f] text-dim hover:bg-dim hover:text-cream"
      >
        {children}
      </option>
    )
  }
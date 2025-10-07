"use client"
import { Button } from '@/components/ui/button'
import { SignInButton, useUser } from '@clerk/nextjs'
import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

const MenuOptions =[
    {
        name: "Contact Us",
        path: "/contact",
    },
    {
        name: "About Us",
        path: "/about",
    },
    {
        name: "Pricing",
        path: "/pricing",
    },
]

const Header = () => {
    const { user } = useUser();
  return (
    <div className='flex justify-between items-center p-4 shadow-sm'>
        {/* Logo */}
        <div className='flex items-center gap-1'>
            <Image src="/favicon.svg" alt="Vibra" width={30} height={30} />
            <h2 className='text-xl font-medium'>Vibra AI</h2>
        </div>
        {/* Navigation */}
        <div>
            {MenuOptions.map((menu, index) => (
                <Button variant={'ghost'} key={index}>{menu.name}</Button>
            ))}
        </div>
        {/* Call to Action */}
        {!user ? <SignInButton mode='modal' forceRedirectUrl={"/workspace"}>
        <Button>Get Started <ArrowRight /></Button>
        </SignInButton>
        :
        <Link href="/workspace">
        <Button>Get Started <ArrowRight /></Button>
        </Link>
        }
    </div>
  )
}

export default Header
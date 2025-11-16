import React from 'react'
import Course from './_components/Course'
import Categories from './_components/Categories'
import Banner from './_components/Banner'
import WhyEnroll from './_components/WhyEnroll'
import ContactSection from './_components/ContactSection'
// import Teacher from './_components/Teacher'

export default function Home() {
  return (
    <div>
      <Banner />
      <Categories />
      <Course />
      <WhyEnroll />
      <ContactSection />
    </div>
  )
}

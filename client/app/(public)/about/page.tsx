"use client";
import Teacher from "../_components/Teacher";

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-purple-700 py-20 border-b">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 animate-fade-in">
            Our Story
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-yellow-400 to-orange-400 mx-auto mb-6 rounded-full"></div>
          <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto leading-relaxed font-light">
            ALOK SHIKHA, where <span className="font-semibold text-white">#SmartEducation</span> begins
          </p>
        </div>
      </section>

      {/* Welcome Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-800 mb-4 relative inline-block">
                Welcome to ALOK SHIKHA
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
              </h2>
            </div>
            <div className="bg-gradient-to-br from-white to-blue-50 p-10 rounded-2xl shadow-lg border border-blue-100 transform hover:shadow-xl transition-all duration-300">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-2xl">🎓</span>
                </div>
                <p className="text-xl text-gray-700 leading-relaxed font-medium">
                  As a premier "School of Digital Education" and one of
                  Bangladesh's leading Online Education Platforms, ALOK SHIKHA is
                  dedicated to nurturing the smart citizens of our country and
                  beyond.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
            {/* Our Journey Card */}
            <div className="group bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-white text-xl">🚀</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Our Journey</h3>
              </div>
              <div className="space-y-4">
                <p className="text-gray-700 leading-relaxed text-lg">
                  Established in 2019, ALOK SHIKHA is registered as a
                  proprietorship venture under the stewardship of Md. Fahad
                  Hossain. Led by our CEO and a dedicated management team, we
                  tirelessly work towards realizing the Vision 2041 of our nation.
                </p>
                <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                  <p className="text-gray-700 font-medium">
                    We have a special focus on transforming the education sector
                    into a hub of innovation and excellence.
                  </p>
                </div>
              </div>
            </div>

            {/* Our Specialties Card */}
            <div className="group bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-white text-xl">⭐</span>
                </div>
                <h4 className="text-2xl font-bold text-gray-800">Our Specialties</h4>
              </div>
              <ul className="space-y-4">
                {[
                  "Comprehensive academic and professional support",
                  "Online courses and personalized offline programs",
                  "General education and technical skills",
                  "Soft skills and knowledge building"
                ].map((item, index) => (
                  <li key={index} className="flex items-start group/item hover:bg-gray-50 p-3 rounded-lg transition-colors duration-200">
                    <span className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-4 mt-1">
                      <span className="text-green-500 text-sm font-bold">✓</span>
                    </span>
                    <span className="text-gray-700 text-lg">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h3 className="text-4xl font-bold text-gray-800 mb-4 relative inline-block">
                Our Vision
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
              </h3>
            </div>
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-10 rounded-2xl shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>
              <div className="relative z-10">
                <p className="text-xl leading-relaxed text-center font-light">
                  Under the visionary leadership of our management team, ALOK
                  SHIKHA has made significant strides in positively impacting the
                  education sector. We firmly believe that our meaningful
                  contributions have played a pivotal role in shaping the future
                  of education.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Teacher Component */}
      <div className="bg-gradient-to-br from-gray-50 to-blue-50 py-20">
        <Teacher />
      </div>

      {/* Final Commitment */}
      <section className="py-20 bg-white border-t">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto text-center">
            <div className="mb-12">
              <h3 className="text-4xl font-bold text-gray-800 mb-4 relative inline-block">
                Our Commitment
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-20 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
              </h3>
            </div>
            
            <div className="bg-white p-10 rounded-2xl shadow-lg border border-gray-100 mb-8 transform hover:shadow-xl transition-all duration-300">
              <p className="text-xl text-gray-700 mb-8 leading-relaxed font-medium">
                With a team of mentors, teachers, and staff fully dedicated to our
                mission, we are confident in our ability to realize our
                aspirations and elevate ALOK SHIKHA to new heights within the
                global education landscape.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <div className="bg-gradient-to-r from-gray-800 to-blue-900 text-white px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <span className="text-lg font-semibold">
                    #SmartEducation starts here at ALOK SHIKHA!
                  </span>
                </div>
                <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <span className="text-lg font-semibold">
                    Join Our Journey!
                  </span>
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
              {[
                { number: "2019", label: "Founded" },
                { number: "50K+", label: "Students" },
                { number: "100+", label: "Courses" },
                { number: "95%", label: "Success Rate" }
              ].map((stat, index) => (
                <div key={index} className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
                  <div className="text-2xl font-bold text-gray-800 mb-2">{stat.number}</div>
                  <div className="text-gray-600 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
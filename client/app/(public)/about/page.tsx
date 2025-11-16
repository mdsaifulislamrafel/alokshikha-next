"use client";
import Teacher from "../_components/Teacher";

const About = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-white py-16 border-b">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Our Story
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            ALOK SHIKHA, where #SmartEducation begins
          </p>
        </div>
      </section>

      {/* Welcome Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
              Welcome to ALOK SHIKHA
            </h2>
            <div className="bg-gray-50 p-8 rounded-lg">
              <p className="text-lg text-gray-700 leading-relaxed text-center">
                As a premier "School of Digital Education" and one of
                Bangladesh's leading Online Education Platforms, ALOK SHIKHA is
                dedicated to nurturing the smart citizens of our country and
                beyond.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
            <div className="bg-white p-8 rounded-lg shadow-sm border">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                Our Journey
              </h3>
              <p className="text-gray-700 mb-4 leading-relaxed">
                Established in 2019, ALOK SHIKHA is registered as a
                proprietorship venture under the stewardship of Md. Fahad
                Hossain. Led by our CEO and a dedicated management team, we
                tirelessly work towards realizing the Vision 2041 of our nation.
              </p>
              <p className="text-gray-700 leading-relaxed">
                We have a special focus on transforming the education sector
                into a hub of innovation and excellence.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm border">
              <h4 className="text-xl font-semibold text-gray-800 mb-6">
                Our Specialties
              </h4>
              <ul className="space-y-4 text-gray-700">
                <li className="flex items-start">
                  <span className="text-green-500 mr-3 mt-1">•</span>
                  <span>Comprehensive academic and professional support</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-3 mt-1">•</span>
                  <span>Online courses and personalized offline programs</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-3 mt-1">•</span>
                  <span>General education and technical skills</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-3 mt-1">•</span>
                  <span>Soft skills and knowledge building</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-8">
              Our Vision
            </h3>
            <div className="bg-blue-50 p-8 rounded-lg border border-blue-100">
              <p className="text-lg text-gray-700 leading-relaxed">
                Under the visionary leadership of our management team, ALOK
                SHIKHA has made significant strides in positively impacting the
                education sector. We firmly believe that our meaningful
                contributions have played a pivotal role in shaping the future
                of education.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Teacher Component */}
      <Teacher />

      {/* Final Commitment */}
      <section className="py-16 bg-white border-t">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-8">
              Our Commitment
            </h3>
            <p className="text-lg text-gray-700 mb-8 leading-relaxed">
              With a team of mentors, teachers, and staff fully dedicated to our
              mission, we are confident in our ability to realize our
              aspirations and elevate ALOK SHIKHA to new heights within the
              global education landscape.
            </p>
            <div className="bg-gray-800 text-white px-8 py-4 rounded-lg inline-block">
              <span className="text-lg font-semibold">
                #SmartEducation starts here at ALOK SHIKHA!
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;

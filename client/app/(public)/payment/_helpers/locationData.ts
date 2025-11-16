// Bangladesh Location Data - Complete Structure with Major Areas
type LocationData = {
  [division: string]: {
    [district: string]: string[];
  };
};

export const bangladeshLocations: LocationData = {
  // Dhaka Division
  "Dhaka": {
    "Dhaka": [
      // Central Dhaka
      "Dhanmondi", "New Market", "Azimpur", "Lalbagh", "Chawkbazar", "Sutrapur", "Kotwali", "Ramna", "Motijheel", "Paltan", "Shahbagh", "TSC Area", "Curzon Hall Area",
      
      // North Dhaka
      "Gulshan", "Banani", "Baridhara", "Niketan", "Mohakhali", "Tejgaon", "Karwan Bazar", "Farmgate", "Kawran Bazar", "Panthapath", "Indira Road", "Eskaton", "Malibagh", "Mouchak", "Moghbazar", "Wireless", "Shantinagar", "Kakrail", "Paltan", "Rajarbagh",
      
      // Uttara & Nearby
      "Uttara", "Uttarkhan", "Dakshinkhan", "Azampur", "Housebuilding", "Airport", "Jasimuddin", "Diabari",
      
      // Mirpur Area
      "Mirpur 1", "Mirpur 2", "Mirpur 6", "Mirpur 10", "Mirpur 11", "Mirpur 12", "Mirpur 14", "Shah Ali", "Kazipara", "Shewrapara", "Agargaon", "Sher-e-Bangla Nagar", "Rokeya Sarani",
      
      // Wari & Old Dhaka
      "Wari", "Gandaria", "Shantinagar", "Arambagh", "Kamrangirchar", "Sadarghat", "Islampur", "Bangshal", "Chawk Mughal", "Shakhari Bazar", "Tanti Bazar", "Patuatuli",
      
      // Mohammadpur & Nearby
      "Mohammadpur", "Shyamoli", "Adabor", "Mohammadia Housing", "Lalmatia", "Kalabagan", "Green Road", "Panthapath",
      
      // Jatrabari & South
      "Jatrabari", "Basabo", "Khilgaon", "Sabujbagh", "Mugdapara", "Meradia", "Rampura", "Banasree", "Aftabnagar", "Merul Badda", "Badda", "Bhatara", "Natun Bazar",
      
      // Dhamrai, Savar, Keraniganj
      "Savar", "Ashulia", "Hemayetpur", "Dhamrai", "Keraniganj", "Dohar", "Nawabganj"
    ],
    "Gazipur": ["Gazipur Sadar", "Tongi", "Kaliakair", "Kapasia", "Sreepur", "Kaliganj", "Board Bazar", "Chandra", "Hotapara", "Pubail", "Konabari"],
    "Narayanganj": ["Narayanganj Sadar", "Fatullah", "Siddhirganj", "Kanchpur", "Araihazar", "Bandar", "Rupganj", "Sonargaon", "Pagla", "Signboard"],
    "Tangail": ["Tangail Sadar", "Mirzapur", "Kalihati", "Madhupur", "Ghatail", "Sakhipur", "Delduar", "Basail", "Bhuapur", "Dhanbari", "Nagarpur", "Gopalpur", "Elenga"],
    "Kishoreganj": ["Kishoreganj Sadar", "Bhairab", "Bajitpur", "Austagram", "Hossainpur", "Karimganj", "Katiadi", "Kuliarchar", "Mithamain", "Nikli", "Pakundia", "Tarail", "Itna"],
    "Manikganj": ["Manikganj Sadar", "Singair", "Shibalaya", "Saturia", "Harirampur", "Ghior", "Daulatpur"],
    "Munshiganj": ["Munshiganj Sadar", "Sreenagar", "Sirajdikhan", "Louhajang", "Gazaria", "Tongibari"],
    "Faridpur": ["Faridpur Sadar", "Boalmari", "Alfadanga", "Madhukhali", "Bhanga", "Nagarkanda", "Charbhadrasan", "Sadarpur", "Saltha"],
    "Gopalganj": ["Gopalganj Sadar", "Kashiani", "Tungipara", "Kotalipara", "Muksudpur"],
    "Madaripur": ["Madaripur Sadar", "Shibchar", "Kalkini", "Rajoir"],
    "Shariatpur": ["Shariatpur Sadar", "Naria", "Zajira", "Gosairhat", "Bhedarganj", "Damudya"],
    "Rajbari": ["Rajbari Sadar", "Goalanda", "Pangsha", "Baliakandi", "Kalukhali"],
    "Narsingdi": ["Narsingdi Sadar", "Belabo", "Monohardi", "Palash", "Raipura", "Shibpur"]
  },

  // Chittagong Division
  "Chittagong": {
    "Chittagong": [
      // Chittagong City Areas
      "Agrabad", "Nasirabad", "Panchlaish", "Khulshi", "Halishahar", "Chandgaon", "Bayazid", "Akbar Shah", "Oxygen", "Sholoshahar", "Anderkilla", "Kotwali", "Pahartali", "Double Mooring", "Chawkbazar", "Bakalia", "Chandanaish", "EPZ", "Karnaphuli", "Patenga",
      
      // Other areas
      "Rangunia", "Sitakunda", "Mirsharai", "Patiya", "Sandwip", "Banshkhali", "Boalkhali", "Anwara", "Chandnaish", "Satkania", "Lohagara", "Hathazari", "Fatikchhari", "Raozan"
    ],
    "Cox's Bazar": ["Cox's Bazar Sadar", "Chakaria", "Teknaf", "Ukhia", "Ramu", "Pekua", "Kutubdia", "Moheshkhali"],
    "Cumilla": ["Cumilla Sadar", "Brahmanpara", "Burichang", "Chandina", "Chauddagram", "Daudkandi", "Debidwar", "Homna", "Laksam", "Muradnagar", "Nangalkot", "Cumilla Sadar South", "Barura", "Lalmai", "Monohargonj", "Meghna", "Titas"],
    "Brahmanbaria": ["Brahmanbaria Sadar", "Kasba", "Nasirnagar", "Sarail", "Ashuganj", "Akhaura", "Nabinagar", "Bancharampur", "Bijoynagar"],
    "Rangamati": ["Rangamati Sadar", "Kaptai", "Kawkhali", "Baghaichari", "Barkal", "Langadu", "Rajasthali", "Belaichari", "Juraichari", "Naniyachar"],
    "Noakhali": ["Noakhali Sadar", "Companiganj", "Begumganj", "Hatia", "Subarnachar", "Kabirhat", "Senbag", "Chatkhil", "Sonaimuri"],
    "Feni": ["Feni Sadar", "Chhagalnaiya", "Daganbhuiyan", "Parshuram", "Sonagazi", "Fulgazi"],
    "Khagrachhari": ["Khagrachhari Sadar", "Dighinala", "Panchari", "Laxmichhari", "Mahalchari", "Manickchari", "Ramgarh", "Matiranga", "Guimara"],
    "Bandarban": ["Bandarban Sadar", "Alikadam", "Naikhongchhari", "Rowangchhari", "Lama", "Ruma", "Thanchi"],
    "Lakshmipur": ["Lakshmipur Sadar", "Raipur", "Ramgati", "Ramganj", "Kamalnagar"]
  },

  // Rajshahi Division
  "Rajshahi": {
    "Rajshahi": ["Rajshahi City", "Shaheb Bazar", "Boalia", "Motihar", "Rajpara", "Uposhahar", "Paba", "Durgapur", "Mohonpur", "Charghat", "Puthia", "Bagha", "Godagari", "Tanore"],
    "Bogura": ["Bogura Sadar", "Satmatha", "Sherpur Road", "Tin Matha", "Adamdighi", "Dhunat", "Dhupchanchia", "Gabtali", "Kahaloo", "Nandigram", "Sariakandi", "Shajahanpur", "Sherpur", "Shibganj", "Sonatala"],
    "Natore": ["Natore Sadar", "Baraigram", "Bagatipara", "Lalpur", "Singra"],
    "Naogaon": ["Naogaon Sadar", "Atrai", "Badalgachi", "Manda", "Dhamoirhat", "Mohadevpur", "Niamatpur", "Patnitala", "Porsha", "Raninagar", "Sapahar"],
    "Pabna": ["Pabna Sadar", "Ishwardi", "Bhangura", "Atgharia", "Chatmohar", "Santhia", "Faridpur", "Bera", "Sujanagar"],
    "Sirajganj": ["Sirajganj Sadar", "Belkuchi", "Chauhali", "Kamarkhand", "Kazipur", "Raiganj", "Shahjadpur", "Tarash", "Ullahpara"],
    "Chapainawabganj": ["Chapainawabganj Sadar", "Gomastapur", "Nachole", "Bholahat", "Shibganj"],
    "Joypurhat": ["Joypurhat Sadar", "Akkelpur", "Kalai", "Khetlal", "Panchbibi"]
  },

  // Khulna Division
  "Khulna": {
    "Khulna": ["Khulna City", "Sonadanga", "Khalishpur", "Doulatpur", "Boyra", "Khan Jahan Ali", "Rupsha", "Paikgacha", "Fultala", "Dighalia", "Terokhada", "Dumuria", "Botiaghata", "Dakop", "Koyra"],
    "Jessore": ["Jessore Sadar", "C&B Area", "Boro Bazar", "Court Area", "Abhaynagar", "Bagherpara", "Chaugachha", "Jhikargachha", "Keshabpur", "Manirampur", "Sharsha"],
    "Satkhira": ["Satkhira Sadar", "Assasuni", "Debhata", "Kalaroa", "Kaliganj", "Shyamnagar", "Tala"],
    "Magura": ["Magura Sadar", "Mohammadpur", "Shalikha", "Sreepur"],
    "Bagerhat": ["Bagerhat Sadar", "Chitalmari", "Fakirhat", "Kachua", "Mollahat", "Mongla", "Morrelganj", "Rampal", "Sarankhola"],
    "Jhenaidah": ["Jhenaidah Sadar", "Shailkupa", "Harinakundu", "Kaliganj", "Kotchandpur", "Moheshpur"],
    "Kushtia": ["Kushtia Sadar", "Kumarkhali", "Khoksa", "Mirpur", "Daulatpur", "Bheramara"],
    "Chuadanga": ["Chuadanga Sadar", "Alamdanga", "Damurhuda", "Jibannagar"],
    "Meherpur": ["Meherpur Sadar", "Gangni", "Mujibnagar"],
    "Narail": ["Narail Sadar", "Lohagara", "Kalia"]
  },

  // Barisal Division
  "Barisal": {
    "Barisal": ["Barisal Sadar", "Kotwali", "Band Road", "Sagordi", "Nathullabad", "Bakerganj", "Babuganj", "Wazirpur", "Banaripara", "Gournadi", "Agailjhara", "Mehendiganj", "Muladi", "Hizla"],
    "Bhola": ["Bhola Sadar", "Borhanuddin", "Char Fasson", "Daulatkhan", "Lalmohan", "Manpura", "Tazumuddin"],
    "Patuakhali": ["Patuakhali Sadar", "Bauphal", "Dashmina", "Galachipa", "Kalapara", "Mirzaganj", "Rangabali", "Dumki"],
    "Pirojpur": ["Pirojpur Sadar", "Nazirpur", "Kawkhali", "Zianagar", "Bhandaria", "Mathbaria", "Nesarabad"],
    "Jhalokati": ["Jhalokati Sadar", "Kathalia", "Nalchity", "Rajapur"],
    "Barguna": ["Barguna Sadar", "Amtali", "Betagi", "Bamna", "Pathorghata", "Taltali"]
  },

  // Sylhet Division
  "Sylhet": {
    "Sylhet": ["Sylhet Sadar", "Ambarkhana", "Zindabazar", "Bandarbazar", "Rikabibazar", "Chowhatta", "Lamabazar", "Dargah Gate", "Beanibazar", "Bishwanath", "Balaganj", "Companiganj", "Fenchuganj", "Golapganj", "Gowainghat", "Jaintiapur", "Kanaighat", "Osmani Nagar", "Zakiganj"],
    "Moulvibazar": ["Moulvibazar Sadar", "Barlekha", "Juri", "Kamalganj", "Kulaura", "Rajnagar", "Sreemangal"],
    "Habiganj": ["Habiganj Sadar", "Ajmiriganj", "Bahubal", "Baniyachong", "Chunarughat", "Lakhai", "Madhabpur", "Nabiganj", "Sayestaganj"],
    "Sunamganj": ["Sunamganj Sadar", "Bishwamvarpur", "Chhatak", "Derai", "Dharamapasha", "Dowarabazar", "Jagannathpur", "Jamalganj", "Sulla", "Tahirpur", "South Sunamganj"]
  },

  // Rangpur Division
  "Rangpur": {
    "Rangpur": ["Rangpur Sadar", "Guptapara", "Mahiganj", "Munshipara", "Station Road", "Badarganj", "Gangachhara", "Kaunia", "Mithapukur", "Pirgachha", "Pirganj", "Taraganj"],
    "Dinajpur": ["Dinajpur Sadar", "Birampur", "Birganj", "Biral", "Bochaganj", "Chirirbandar", "Fulbari", "Ghoraghat", "Hakimpur", "Kaharole", "Khansama", "Nawabganj", "Parbatipur"],
    "Kurigram": ["Kurigram Sadar", "Nageshwari", "Bhurungamari", "Phulbari", "Rajarhat", "Ulipur", "Chilmari", "Rowmari", "Char Rajibpur"],
    "Lalmonirhat": ["Lalmonirhat Sadar", "Aditmari", "Kaliganj", "Hatibandha", "Patgram"],
    "Nilphamari": ["Nilphamari Sadar", "Saidpur", "Jaldhaka", "Kishoreganj", "Domar", "Dimla"],
    "Gaibandha": ["Gaibandha Sadar", "Gobindaganj", "Palashbari", "Saghata", "Phulchhari", "Sundarganj", "Sadullapur"],
    "Thakurgaon": ["Thakurgaon Sadar", "Pirganj", "Ranisankail", "Haripur", "Baliadangi"],
    "Panchagarh": ["Panchagarh Sadar", "Debiganj", "Boda", "Atwari", "Tetulia"]
  },

  // Mymensingh Division
  "Mymensingh": {
    "Mymensingh": ["Mymensingh Sadar", "Muktagachha", "Fulbaria", "Gaffargaon", "Gauripur", "Haluaghat", "Ishwarganj", "Nandail", "Phulpur", "Bhaluka", "Trishal", "Dhobaura"],
    "Jamalpur": ["Jamalpur Sadar", "Melandaha", "Islampur", "Dewanganj", "Sarishabari", "Madarganj", "Bakshiganj"],
    "Netrokona": ["Netrokona Sadar", "Atpara", "Barhatta", "Durgapur", "Kalmakanda", "Kendua", "Khaliajuri", "Madan", "Mohanganj", "Purbadhala"],
    "Sherpur": ["Sherpur Sadar", "Nalitabari", "Sreebordi", "Nokla", "Jhenaigati"]
  }
};

// Helper functions
export const getAllDivisions = (): string[] => {
  return Object.keys(bangladeshLocations);
};

export const getDistrictsByDivision = (division: string): string[] => {
  if (!division || !bangladeshLocations[division]) return [];
  return Object.keys(bangladeshLocations[division]);
};

export const getCitiesByDistrict = (division: string, district: string): string[] => {
  if (!division || !district || !bangladeshLocations[division] || !bangladeshLocations[division][district]) {
    return [];
  }
  return bangladeshLocations[division][district];
};
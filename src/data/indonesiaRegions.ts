export interface DistrictOption {
  name: string;
  villages: string[];
}

export interface RegencyOption {
  name: string;
  districts: DistrictOption[];
}

export interface ProvinceOption {
  name: string;
  regencies: RegencyOption[];
}

export const OTHER_OPTION_LABEL = 'Lainnya (Ketik Manual)';

export const INDONESIA_REGION_TREE: ProvinceOption[] = [
  {
    name: 'Jawa Barat',
    regencies: [
      {
        name: 'Kabupaten Bogor',
        districts: [
          {
            name: 'Ciawi',
            villages: [
              'Banjar Wangi',
              'Banjar Waru',
              'Bendungan',
              'Bitung Sari',
              'Bojong Murni',
              'Ciawi',
              'Cibedug',
              'Cileungsi',
              'Citapen',
              'Jambu Luwuk',
              'Pandansari',
              'Seuseupan',
              'Teluk Pinang',
            ],
          },
          {
            name: 'Caringin',
            villages: [
              'Caringin',
              'Ciherang Pondok',
              'Ciderum',
              'Cinagara',
              'Lemah Duhur',
              'Muara Jaya',
              'Pancawati',
              'Pasir Buncir',
              'Pasir Muncang',
              'Tangkil',
            ],
          },
          {
            name: 'Cigombong',
            villages: [
              'Ciadeug',
              'Ciburayut',
              'Ciburuy',
              'Cigombong',
              'Cisalada',
              'Pasirjaya',
              'Srogol',
              'Tugujaya',
              'Watesjaya',
            ],
          },
          {
            name: 'Megamendung',
            villages: [
              'Cipayung Datar',
              'Cipayung Girang',
              'Gadog',
              'Kuta',
              'Megamendung',
              'Pasir Angin',
              'Sukagalih',
              'Sukakarya',
              'Sukamahi',
              'Sukamaju',
              'Sukamanah',
              'Sukaresmi',
            ],
          },
          {
            name: 'Cisarua',
            villages: [
              'Batu Layang',
              'Cibeureum',
              'Cilember',
              'Cisarua',
              'Citeko',
              'Jogjogan',
              'Kopo',
              'Leuwimalang',
              'Tugu Selatan',
              'Tugu Utara',
            ],
          },
          {
            name: 'Cibinong',
            villages: [
              'Cibinong',
              'Cirimekar',
              'Ciriung',
              'Harapan Jaya',
              'Karadenan',
              'Nanggewer',
              'Pabuaran',
              'Pakansari',
              'Pondok Rajeg',
              'Sukahati',
              'Tengah',
            ],
          },
        ],
      },
      {
        name: 'Kota Bogor',
        districts: [
          {
            name: 'Bogor Selatan',
            villages: [
              'Batutulis',
              'Bojongkerta',
              'Bondongan',
              'Cikaret',
              'Cipaku',
              'Empang',
              'Harjasari',
              'Kertamaya',
              'Lawanggintung',
              'Muarasari',
              'Pakuan',
              'Pamoyanan',
              'Rancamaya',
              'Ranggamekar',
            ],
          },
          {
            name: 'Bogor Timur',
            villages: [
              'Baranangsiang',
              'Katulampa',
              'Sindangrasa',
              'Sindangsari',
              'Sukasari',
              'Tajur',
            ],
          },
          {
            name: 'Bogor Tengah',
            villages: [
              'Babakan',
              'Babakan Pasar',
              'Cibogor',
              'Ciwaringin',
              'Gudang',
              'Kebon Kalapa',
              'Pabaton',
              'Paledang',
              'Panaragan',
              'Sempur',
              'Tegallega',
            ],
          },
          {
            name: 'Bogor Barat',
            villages: [
              'Balumbang Jaya',
              'Bubulak',
              'Cilendek Barat',
              'Cilendek Timur',
              'Curug',
              'Gunungbatu',
              'Loji',
              'Margajaya',
              'Menteng',
              'Sindangbarang',
              'Situ Gede',
            ],
          },
          {
            name: 'Tanah Sareal',
            villages: [
              'Cibadak',
              'Kayumanis',
              'Kebon Pedes',
              'Kedung Badak',
              'Kedung Jaya',
              'Kedung Waringin',
              'Kencana',
              'Mekarwangi',
              'Sukadamai',
              'Sukaresmi',
              'Tanah Sareal',
            ],
          },
        ],
      },
      {
        name: 'Kabupaten Sukabumi',
        districts: [
          {
            name: 'Kabandungan',
            villages: [
              'Cianaga',
              'Cihamerang',
              'Cipeuteuy',
              'Kabandungan',
              'Mekarjaya',
              'Tugubandung',
            ],
          },
          {
            name: 'Kalapanunggal',
            villages: [
              'Gunung Endut',
              'Kadununggal',
              'Kalapanunggal',
              'Makasari',
              'Palasari Girang',
              'Pulosari',
              'Walangsari',
            ],
          },
          {
            name: 'Cikidang',
            villages: [
              'Bumisari',
              'Cicareuh',
              'Cijambe',
              'Cikarae Thoyyibah',
              'Cikidang',
              'Cikiray',
              'Gunungmalang',
              'Mekarnangka',
              'Nangkakoneng',
              'Pangkalan',
              'Sampora',
              'Tamansari',
            ],
          },
          {
            name: 'Bojong Genteng',
            villages: [
              'Berekah',
              'Bojonggaling',
              'Bojonggenteng',
              'Cibodas',
              'Cipanengah',
            ],
          },
          {
            name: 'Cicurug',
            villages: [
              'Bangbayang',
              'Benda',
              'Caringin',
              'Cicurug',
              'Cisaat',
              'Kutajaya',
              'Mekarsari',
              'Nangerang',
              'Nyangkowek',
              'Pasawahan',
              'Purwasari',
              'Tenjoayu',
              'Tenjolaya',
            ],
          },
          {
            name: 'Parungkuda',
            villages: [
              'Babakanjaya',
              'Bojongkokosan',
              'Kompa',
              'Langensari',
              'Palasari Hilir',
              'Parungkuda',
              'Pondokkaso Landeuh',
              'Sundawenang',
            ],
          },
        ],
      },
      {
        name: 'Kota Depok',
        districts: [
          {
            name: 'Beji',
            villages: ['Beji', 'Beji Timur', 'Kemiri Muka', 'Kukusan', 'Pondok Cina', 'Tanah Baru'],
          },
          {
            name: 'Pancoran Mas',
            villages: ['Depok', 'Depok Jaya', 'Mampang', 'Pancoran Mas', 'Rangkapan Jaya', 'Rangkapan Jaya Baru'],
          },
        ],
      },
      {
        name: 'Kota Bandung',
        districts: [
          {
            name: 'Coblong',
            villages: ['Cipaganti', 'Dago', 'Lebak Gede', 'Lebak Siliwangi', 'Sadang Serang', 'Sekeloa'],
          },
          {
            name: 'Sukajadi',
            villages: ['Cipedes', 'Pasteur', 'Sukabungah', 'Sukagalih', 'Sukawarna'],
          },
        ],
      },
    ],
  },
  {
    name: 'DKI Jakarta',
    regencies: [
      {
        name: 'Jakarta Selatan',
        districts: [
          {
            name: 'Pasar Minggu',
            villages: ['Cilandak Timur', 'Jati Padang', 'Kebagusan', 'Pasar Minggu', 'Pejaten Barat', 'Pejaten Timur', 'Ragunan'],
          },
          {
            name: 'Jagakarsa',
            villages: ['Ciganjur', 'Cipedak', 'Jagakarsa', 'Lenteng Agung', 'Srengseng Sawah', 'Tanjung Barat'],
          },
        ],
      },
      {
        name: 'Jakarta Timur',
        districts: [
          {
            name: 'Ciracas',
            villages: ['Cibubur', 'Ciracas', 'Kelapa Dua Wetan', 'Rambutan', 'Susukan'],
          },
          {
            name: 'Pasar Rebo',
            villages: ['Baru', 'Cijantung', 'Gedong', 'Kalisari', 'Pekayon'],
          },
        ],
      },
    ],
  },
  {
    name: 'Banten',
    regencies: [
      {
        name: 'Kota Tangerang Selatan',
        districts: [
          {
            name: 'Serpong',
            villages: ['Buaran', 'Ciater', 'Cilenggang', 'Lengkong Gudang', 'Lengkong Wetan', 'Rawa Buntu', 'Rawa Mekar Jaya', 'Serpong'],
          },
        ],
      },
      {
        name: 'Kota Tangerang',
        districts: [
          {
            name: 'Cipondoh',
            villages: ['Cipondoh', 'Cipondoh Indah', 'Cipondoh Makmur', 'Gondrong', 'Kenanga', 'Ketapang', 'Petir', 'Poris Plawad'],
          },
        ],
      },
    ],
  },
  {
    name: 'Jawa Tengah',
    regencies: [
      {
        name: 'Kota Semarang',
        districts: [
          {
            name: 'Tembalang',
            villages: ['Bulusan', 'Jangli', 'Kedungmundu', 'Kramas', 'Meteseh', 'Rowosari', 'Sendangmulyo', 'Tembalang'],
          },
        ],
      },
    ],
  },
  {
    name: 'Jawa Timur',
    regencies: [
      {
        name: 'Kota Surabaya',
        districts: [
          {
            name: 'Gubeng',
            villages: ['Airlangga', 'Baratajaya', 'Gubeng', 'Kertajaya', 'Mojo', 'Pucang Sewu'],
          },
        ],
      },
    ],
  },
];

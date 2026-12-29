// Auto-extracted from ECC-01.02-VISUAL-EQUIPMENT.md and prototype-reference.html (ECC 2027).
// Preserves exact canonical IDs, titles, objectives, practices, coordinates, and visual state patches.

export interface EccEquipmentNode {
  id: string;
  kind: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  detail: string;
  tone?: string;
  shape?: string;
  layout?: string;
  clipped?: boolean;
  value?: number;
}

export interface EccEquipmentLink {
  id: string;
  source: string;
  target: string;
  visible?: boolean;
  dashed?: boolean;
}

export interface EccEquipmentStep {
  action: 'click' | 'drag' | 'highlight' | 'key';
  target: string;
  caption: string;
  patch: Record<string, Partial<EccEquipmentNode>>;
  durationMs: number;
  source?: string;
  link?: string;
  keys?: string;
}

export interface EccEquipmentLesson {
  id: string;
  title: string;
  source: string;
  objective: string;
  scenario: string;
  practice: string;
  canvas: [number, number];
  nodes: EccEquipmentNode[];
  links: EccEquipmentLink[];
  steps: EccEquipmentStep[];
  visualStatus?: string;
}

export interface EccPrototypeStep {
  action: 'highlight' | 'move' | 'click' | 'drag' | 'key' | 'type';
  target?: string;
  from?: string;
  to?: string;
  keys?: string;
  text?: string;
  caption: string;
  state?: {
    keys?: string[];
    hint?: string;
    range?: string;
    name?: string;
    selected?: boolean;
    editing?: boolean;
  };
}

export interface EccPrototypeLesson {
  id: string;
  title: string;
  asset: 'keyboard' | 'files' | 'sheet';
  subtitle: string;
  practice: string;
  steps: EccPrototypeStep[];
}

export const ECC_EQUIPMENT_SIMULATIONS: EccEquipmentLesson[] = [
  {
    "id": "ECC-01.02.001",
    "title": "Computer & Peripheral Devices",
    "source": "tab ECC-01, baris 13.",
    "objective": "Mengenal fungsi komputer, monitor, keyboard, mouse dan perangkat pendukung.",
    "scenario": "Sorot unit komputer, monitor, keyboard, mouse, printer dan perangkat pendukung; tampilkan fungsi input, proses, output.",
    "practice": "Identifikasi 5 perangkat di lab dan kegunaannya.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "desk",
        "kind": "panel",
        "x": 45,
        "y": 95,
        "w": 1190,
        "h": 505,
        "text": "MEJA KERJA ADMINISTRASI",
        "detail": "",
        "tone": "muted"
      },
      {
        "id": "unit",
        "kind": "tower",
        "x": 95,
        "y": 205,
        "w": 155,
        "h": 260,
        "text": "Unit komputer",
        "detail": "Proses"
      },
      {
        "id": "monitor",
        "kind": "monitor",
        "x": 315,
        "y": 135,
        "w": 410,
        "h": 237,
        "text": "Monitor",
        "detail": "Output visual"
      },
      {
        "id": "keyboard",
        "kind": "keyboard",
        "x": 320,
        "y": 405,
        "w": 350,
        "h": 112,
        "text": "Keyboard",
        "detail": "Input teks"
      },
      {
        "id": "mouse",
        "kind": "mouse",
        "x": 705,
        "y": 405,
        "w": 110,
        "h": 118,
        "text": "Mouse",
        "detail": "Input pointer"
      },
      {
        "id": "printer",
        "kind": "printer",
        "x": 905,
        "y": 215,
        "w": 250,
        "h": 225,
        "text": "Printer",
        "detail": "Output cetak"
      },
      {
        "id": "status",
        "kind": "status",
        "x": 95,
        "y": 610,
        "w": 1090,
        "h": 70,
        "text": "Kenali perangkat input, proses dan output",
        "detail": "Pilih perangkat untuk melihat fungsinya."
      }
    ],
    "links": [],
    "steps": [
      {
        "action": "highlight",
        "target": "unit",
        "caption": "Unit komputer memproses data dan menjalankan aplikasi.",
        "patch": {
          "status": {
            "text": "PROSES",
            "detail": "Unit komputer menjalankan aplikasi dan memproses data."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "monitor",
        "caption": "Monitor menampilkan hasil pekerjaan.",
        "patch": {
          "status": {
            "text": "OUTPUT",
            "detail": "Monitor menampilkan informasi visual."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "keyboard",
        "caption": "Keyboard memasukkan teks, angka dan perintah.",
        "patch": {
          "status": {
            "text": "INPUT",
            "detail": "Keyboard digunakan untuk mengetik."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "mouse",
        "caption": "Mouse mengarahkan pointer dan memilih objek.",
        "patch": {
          "status": {
            "text": "INPUT",
            "detail": "Mouse memudahkan navigasi dan pemilihan."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "printer",
        "caption": "Printer menghasilkan dokumen fisik.",
        "patch": {
          "status": {
            "text": "OUTPUT",
            "detail": "Printer menghasilkan cetakan."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "status",
        "caption": "Input → proses → output: perangkat bekerja bersama.",
        "patch": {
          "status": {
            "text": "INPUT → PROSES → OUTPUT",
            "detail": "Keyboard/mouse → komputer → monitor/printer."
          }
        },
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.002",
    "title": "Computer Ports & Connections",
    "source": "tab ECC-01, baris 14.",
    "objective": "Mengenal port USB, HDMI, VGA, LAN dan audio beserta penggunaannya.",
    "scenario": "Sorot USB, HDMI, VGA, LAN dan audio; ikuti jalur kabel ke perangkat pasangan; tunjukkan bentuk yang cocok tanpa memaksa.",
    "practice": "Cocokkan kabel dengan port pada PC mati/aman; jelaskan fungsi tiap port.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "back",
        "kind": "panel",
        "x": 55,
        "y": 85,
        "w": 1170,
        "h": 470,
        "text": "PANEL PORT KOMPUTER (ILUSTRASI)",
        "detail": "",
        "tone": "muted"
      },
      {
        "id": "usb",
        "kind": "port",
        "x": 105,
        "y": 195,
        "w": 170,
        "h": 120,
        "text": "USB",
        "detail": "Perangkat data",
        "shape": "usb"
      },
      {
        "id": "hdmi",
        "kind": "port",
        "x": 320,
        "y": 195,
        "w": 170,
        "h": 120,
        "text": "HDMI",
        "detail": "Video + audio",
        "shape": "hdmi"
      },
      {
        "id": "vga",
        "kind": "port",
        "x": 535,
        "y": 195,
        "w": 170,
        "h": 120,
        "text": "VGA",
        "detail": "Video analog",
        "shape": "vga"
      },
      {
        "id": "lan",
        "kind": "port",
        "x": 750,
        "y": 195,
        "w": 170,
        "h": 120,
        "text": "LAN / RJ45",
        "detail": "Jaringan",
        "shape": "lan"
      },
      {
        "id": "audio",
        "kind": "port",
        "x": 965,
        "y": 195,
        "w": 170,
        "h": 120,
        "text": "Audio 3,5 mm",
        "detail": "Suara",
        "shape": "audio"
      },
      {
        "id": "usb-device",
        "kind": "device",
        "x": 105,
        "y": 370,
        "w": 170,
        "h": 125,
        "text": "Mouse / flashdisk",
        "detail": "USB",
        "tone": "blue"
      },
      {
        "id": "hdmi-device",
        "kind": "device",
        "x": 320,
        "y": 370,
        "w": 170,
        "h": 125,
        "text": "Monitor / TV",
        "detail": "HDMI",
        "tone": "blue"
      },
      {
        "id": "vga-device",
        "kind": "device",
        "x": 535,
        "y": 370,
        "w": 170,
        "h": 125,
        "text": "Proyektor lama",
        "detail": "VGA",
        "tone": "blue"
      },
      {
        "id": "lan-device",
        "kind": "device",
        "x": 750,
        "y": 370,
        "w": 170,
        "h": 125,
        "text": "Router / switch",
        "detail": "Ethernet",
        "tone": "blue"
      },
      {
        "id": "audio-device",
        "kind": "device",
        "x": 965,
        "y": 370,
        "w": 170,
        "h": 125,
        "text": "Headset",
        "detail": "Audio",
        "tone": "blue"
      },
      {
        "id": "status",
        "kind": "status",
        "x": 90,
        "y": 590,
        "w": 1100,
        "h": 90,
        "text": "Cocokkan bentuk port dan konektor",
        "detail": "Jangan memasang konektor dengan paksa."
      }
    ],
    "links": [
      {
        "id": "usb-cable",
        "source": "usb",
        "target": "usb-device",
        "visible": false
      },
      {
        "id": "hdmi-cable",
        "source": "hdmi",
        "target": "hdmi-device",
        "visible": false
      },
      {
        "id": "vga-cable",
        "source": "vga",
        "target": "vga-device",
        "visible": false
      },
      {
        "id": "lan-cable",
        "source": "lan",
        "target": "lan-device",
        "visible": false
      },
      {
        "id": "audio-cable",
        "source": "audio",
        "target": "audio-device",
        "visible": false
      }
    ],
    "steps": [
      {
        "action": "drag",
        "target": "usb-device",
        "caption": "USB: cocokkan konektor dengan port USB untuk perangkat data.",
        "patch": {
          "status": {
            "text": "USB",
            "detail": "Hubungkan perangkat sesuai jenis konektor."
          }
        },
        "durationMs": 2400,
        "source": "usb",
        "link": "usb-cable"
      },
      {
        "action": "drag",
        "target": "hdmi-device",
        "caption": "HDMI: satu sambungan dapat membawa video dan audio.",
        "patch": {
          "status": {
            "text": "HDMI",
            "detail": "Hubungkan komputer ke layar dengan port yang sesuai."
          }
        },
        "durationMs": 2400,
        "source": "hdmi",
        "link": "hdmi-cable"
      },
      {
        "action": "drag",
        "target": "vga-device",
        "caption": "VGA: konektor video analog pada perangkat lama.",
        "patch": {
          "status": {
            "text": "VGA",
            "detail": "Cocokkan bentuk dan sekrup konektor bila ada."
          }
        },
        "durationMs": 2400,
        "source": "vga",
        "link": "vga-cable"
      },
      {
        "action": "drag",
        "target": "lan-device",
        "caption": "RJ45: kabel Ethernet untuk jaringan kabel.",
        "patch": {
          "status": {
            "text": "LAN",
            "detail": "Koneksi kabel ke jaringan yang diizinkan."
          }
        },
        "durationMs": 2400,
        "source": "lan",
        "link": "lan-cable"
      },
      {
        "action": "drag",
        "target": "audio-device",
        "caption": "Port audio: gunakan jack yang sesuai fungsi input/output.",
        "patch": {
          "status": {
            "text": "AUDIO",
            "detail": "Periksa simbol headset atau mikrofon."
          }
        },
        "durationMs": 2400,
        "source": "audio",
        "link": "audio-cable"
      },
      {
        "action": "highlight",
        "target": "status",
        "caption": "Periksa bentuk dan label fisik; jangan memaksa konektor.",
        "patch": {},
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.003",
    "title": "Projector & External Display",
    "source": "tab ECC-01, baris 15.",
    "objective": "Menghubungkan komputer ke proyektor atau monitor tambahan serta menggunakan Duplicate dan Extend.",
    "scenario": "Tunjuk kabel layar yang sesuai; pilih sumber input; tekan Win+P; pilih Duplicate lalu Extend; tampilkan dua hasil.",
    "practice": "Dengan izin guru, tampilkan dokumen di layar kedua; kembalikan mode semula.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "pc",
        "kind": "monitor",
        "x": 55,
        "y": 115,
        "w": 390,
        "h": 253,
        "text": "Layar utama",
        "detail": "Dokumen latihan"
      },
      {
        "id": "external",
        "kind": "monitor",
        "x": 535,
        "y": 115,
        "w": 390,
        "h": 253,
        "text": "Layar tambahan",
        "detail": "Belum tersambung",
        "tone": "muted"
      },
      {
        "id": "cable",
        "kind": "button",
        "x": 375,
        "y": 410,
        "w": 230,
        "h": 75,
        "text": "Kabel HDMI / VGA",
        "detail": "Pilih sesuai port"
      },
      {
        "id": "source",
        "kind": "button",
        "x": 685,
        "y": 410,
        "w": 230,
        "h": 75,
        "text": "Input Source",
        "detail": "HDMI / VGA"
      },
      {
        "id": "project",
        "kind": "panel",
        "x": 975,
        "y": 95,
        "w": 265,
        "h": 465,
        "text": "Mode proyeksi",
        "detail": "Win + P"
      },
      {
        "id": "pc-only",
        "kind": "button",
        "x": 995,
        "y": 190,
        "w": 225,
        "h": 60,
        "text": "PC screen only",
        "detail": ""
      },
      {
        "id": "duplicate",
        "kind": "button",
        "x": 995,
        "y": 270,
        "w": 225,
        "h": 60,
        "text": "Duplicate",
        "detail": ""
      },
      {
        "id": "extend",
        "kind": "button",
        "x": 995,
        "y": 350,
        "w": 225,
        "h": 60,
        "text": "Extend",
        "detail": ""
      },
      {
        "id": "second",
        "kind": "button",
        "x": 995,
        "y": 430,
        "w": 225,
        "h": 60,
        "text": "Second screen only",
        "detail": ""
      },
      {
        "id": "status",
        "kind": "status",
        "x": 65,
        "y": 595,
        "w": 1150,
        "h": 85,
        "text": "Sambungkan layar tambahan",
        "detail": "Pilih port dan mode yang sesuai."
      }
    ],
    "links": [
      {
        "id": "video",
        "source": "pc",
        "target": "external",
        "visible": false
      }
    ],
    "steps": [
      {
        "action": "click",
        "target": "cable",
        "caption": "Sambungkan kabel sesuai jenis port pada kedua perangkat.",
        "patch": {
          "status": {
            "text": "Kabel tersambung",
            "detail": "Pilih input yang sama pada layar tambahan."
          }
        },
        "durationMs": 2400,
        "link": "video"
      },
      {
        "action": "click",
        "target": "source",
        "caption": "Pilih input HDMI atau VGA yang sesuai.",
        "patch": {
          "external": {
            "detail": "Sinyal terdeteksi",
            "tone": "green"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "key",
        "target": "project",
        "caption": "Tekan Win + P untuk memilih mode tampilan.",
        "patch": {
          "status": {
            "text": "Menu proyeksi",
            "detail": "Duplicate: layar sama; Extend: ruang kerja tambahan."
          }
        },
        "durationMs": 2400,
        "keys": "Win + P"
      },
      {
        "action": "click",
        "target": "duplicate",
        "caption": "Duplicate menampilkan dokumen yang sama pada kedua layar.",
        "patch": {
          "pc": {
            "detail": "Dokumen latihan"
          },
          "external": {
            "detail": "Dokumen latihan",
            "tone": "green"
          },
          "duplicate": {
            "tone": "selected"
          },
          "status": {
            "text": "DUPLICATE",
            "detail": "Kedua layar menampilkan isi yang sama."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "extend",
        "caption": "Extend memperluas area kerja: layar dapat menampilkan isi berbeda.",
        "patch": {
          "external": {
            "detail": "Catatan rapat"
          },
          "extend": {
            "tone": "selected"
          },
          "duplicate": {
            "tone": "normal"
          },
          "status": {
            "text": "EXTEND",
            "detail": "Layar utama: dokumen; layar kedua: catatan."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "pc-only",
        "caption": "Kembalikan ke layar utama setelah latihan.",
        "patch": {
          "external": {
            "detail": "Tidak menampilkan desktop",
            "tone": "muted"
          },
          "extend": {
            "tone": "normal"
          },
          "pc-only": {
            "tone": "selected"
          }
        },
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.004",
    "title": "Webcam & Microphone",
    "source": "tab ECC-01, baris 16.",
    "objective": "Menghubungkan dan mengatur kamera, mikrofon serta perangkat audio untuk komunikasi online.",
    "scenario": "Hubungkan perangkat; pilih input mikrofon dan lihat indikator suara; buka pratinjau kamera; pilih output audio.",
    "practice": "Uji kamera dan mikrofon dalam aplikasi offline/ruang uji; tidak merekam orang lain.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "cam",
        "kind": "camera",
        "x": 75,
        "y": 130,
        "w": 300,
        "h": 200,
        "text": "Webcam USB",
        "detail": "Pratinjau belum aktif"
      },
      {
        "id": "micro",
        "kind": "device",
        "x": 80,
        "y": 390,
        "w": 285,
        "h": 110,
        "text": "Mikrofon",
        "detail": "Perangkat input"
      },
      {
        "id": "sound",
        "kind": "panel",
        "x": 435,
        "y": 85,
        "w": 785,
        "h": 465,
        "text": "Pengaturan audio & kamera",
        "detail": "Simulasi pengaturan Windows 10"
      },
      {
        "id": "input",
        "kind": "button",
        "x": 475,
        "y": 165,
        "w": 340,
        "h": 65,
        "text": "Input microphone",
        "detail": "Pilih perangkat"
      },
      {
        "id": "meter",
        "kind": "meter",
        "x": 475,
        "y": 265,
        "w": 670,
        "h": 88,
        "text": "Input level",
        "detail": "0%",
        "value": 0
      },
      {
        "id": "preview",
        "kind": "button",
        "x": 865,
        "y": 165,
        "w": 285,
        "h": 65,
        "text": "Camera preview",
        "detail": ""
      },
      {
        "id": "output",
        "kind": "button",
        "x": 475,
        "y": 385,
        "w": 670,
        "h": 72,
        "text": "Output device",
        "detail": "Speaker / headset"
      },
      {
        "id": "status",
        "kind": "status",
        "x": 70,
        "y": 585,
        "w": 1140,
        "h": 95,
        "text": "Uji perangkat komunikasi",
        "detail": "Gunakan ruang uji dan jangan merekam orang lain."
      }
    ],
    "links": [],
    "steps": [
      {
        "action": "highlight",
        "target": "cam",
        "caption": "Hubungkan webcam dan mikrofon sesuai konektor.",
        "patch": {
          "cam": {
            "detail": "Perangkat terdeteksi"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "input",
        "caption": "Pilih mikrofon latihan sebagai input.",
        "patch": {
          "input": {
            "detail": "USB Microphone terpilih",
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "meter",
        "caption": "Ucapkan kata uji untuk mengamati indikator suara.",
        "patch": {
          "meter": {
            "detail": "60%",
            "value": 60
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "preview",
        "caption": "Buka pratinjau kamera untuk memastikan gambar muncul.",
        "patch": {
          "cam": {
            "detail": "Pratinjau aktif (pola uji)",
            "tone": "green"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "output",
        "caption": "Pilih speaker atau headset sebagai keluaran suara.",
        "patch": {
          "output": {
            "detail": "Headset latihan terpilih",
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "status",
        "caption": "Periksa input, output dan camera preview.",
        "patch": {
          "status": {
            "text": "Pemeriksaan selesai",
            "detail": "Tidak ada data rekaman nyata dalam simulasi."
          }
        },
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.005",
    "title": "Network & Wi-Fi Connection",
    "source": "tab ECC-01, baris 17.",
    "objective": "Menghubungkan komputer ke jaringan Wi-Fi, LAN dan hotspot HP.",
    "scenario": "Klik ikon jaringan; pilih SSID latihan, Connect; bedakan ikon LAN dan hotspot; cek status Connected tanpa menampilkan sandi.",
    "practice": "Sambungkan ke jaringan lab yang diizinkan dan cek status; jangan ubah router.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "pc",
        "kind": "monitor",
        "x": 75,
        "y": 115,
        "w": 345,
        "h": 220,
        "text": "PC siswa",
        "detail": "Status: belum terhubung"
      },
      {
        "id": "router",
        "kind": "device",
        "x": 520,
        "y": 125,
        "w": 235,
        "h": 120,
        "text": "Router Wi-Fi",
        "detail": "Jaringan lab"
      },
      {
        "id": "phone",
        "kind": "phone",
        "x": 545,
        "y": 330,
        "w": 160,
        "h": 210,
        "text": "Hotspot HP",
        "detail": "Alternatif berizin"
      },
      {
        "id": "lan",
        "kind": "port",
        "x": 80,
        "y": 390,
        "w": 345,
        "h": 135,
        "text": "Ethernet / LAN",
        "detail": "Koneksi kabel",
        "shape": "lan"
      },
      {
        "id": "network",
        "kind": "panel",
        "x": 810,
        "y": 85,
        "w": 395,
        "h": 470,
        "text": "Jaringan",
        "detail": "Simulasi panel koneksi Windows 10"
      },
      {
        "id": "icon",
        "kind": "button",
        "x": 845,
        "y": 170,
        "w": 320,
        "h": 57,
        "text": "Network icon",
        "detail": "Buka daftar jaringan"
      },
      {
        "id": "ssid",
        "kind": "button",
        "x": 845,
        "y": 245,
        "w": 320,
        "h": 65,
        "text": "ECC-LATIHAN",
        "detail": "SSID fiktif"
      },
      {
        "id": "connect",
        "kind": "button",
        "x": 845,
        "y": 330,
        "w": 320,
        "h": 65,
        "text": "Connect",
        "detail": ""
      },
      {
        "id": "state",
        "kind": "status",
        "x": 845,
        "y": 420,
        "w": 320,
        "h": 90,
        "text": "Not connected",
        "detail": "Tidak ada sandi ditampilkan"
      },
      {
        "id": "status",
        "kind": "status",
        "x": 65,
        "y": 590,
        "w": 1145,
        "h": 90,
        "text": "Gunakan jaringan berizin",
        "detail": "Jangan ubah pengaturan router."
      }
    ],
    "links": [
      {
        "id": "wifi",
        "source": "pc",
        "target": "router",
        "visible": false,
        "dashed": true
      }
    ],
    "steps": [
      {
        "action": "click",
        "target": "icon",
        "caption": "Klik ikon jaringan untuk melihat daftar Wi-Fi.",
        "patch": {
          "ssid": {
            "tone": "blue"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "ssid",
        "caption": "Pilih SSID jaringan latihan yang diizinkan.",
        "patch": {
          "ssid": {
            "detail": "Dipilih",
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "connect",
        "caption": "Pilih Connect. Sandi tidak ditampilkan dalam simulasi.",
        "patch": {
          "state": {
            "text": "Connected",
            "detail": "Jaringan latihan",
            "tone": "green"
          },
          "pc": {
            "detail": "Wi-Fi: terhubung",
            "tone": "green"
          }
        },
        "durationMs": 2400,
        "link": "wifi"
      },
      {
        "action": "highlight",
        "target": "lan",
        "caption": "LAN memakai kabel Ethernet, bukan koneksi Wi-Fi.",
        "patch": {
          "status": {
            "text": "LAN",
            "detail": "Gunakan kabel dan port jaringan yang sesuai."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "phone",
        "caption": "Hotspot HP dapat menjadi alternatif dengan izin instruktur.",
        "patch": {
          "status": {
            "text": "HOTSPOT",
            "detail": "Periksa izin dan kuota sebelum menggunakan."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "state",
        "caption": "Pastikan status Connected sebelum membuka aplikasi online.",
        "patch": {},
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.006",
    "title": "Smartphone & Computer Connection",
    "source": "tab ECC-01, baris 18.",
    "objective": "Menghubungkan HP ke komputer dan melakukan transfer file menggunakan kabel USB atau koneksi nirkabel.",
    "scenario": "Sambungkan HP; pilih File transfer pada HP; buka perangkat di Explorer; salin foto latihan ke folder; tunjuk opsi nirkabel yang diizinkan.",
    "practice": "Pindahkan satu foto contoh dari HP ke PC dan cocokkan ukuran.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "phone",
        "kind": "phone",
        "x": 100,
        "y": 115,
        "w": 235,
        "h": 355,
        "text": "HP latihan",
        "detail": "USB mode: Charging"
      },
      {
        "id": "mode",
        "kind": "button",
        "x": 130,
        "y": 380,
        "w": 175,
        "h": 65,
        "text": "File transfer",
        "detail": ""
      },
      {
        "id": "pc",
        "kind": "panel",
        "x": 610,
        "y": 90,
        "w": 590,
        "h": 470,
        "text": "File manager latihan",
        "detail": "Lokasi: This PC"
      },
      {
        "id": "device",
        "kind": "button",
        "x": 650,
        "y": 165,
        "w": 500,
        "h": 65,
        "text": "Phone / Internal storage",
        "detail": "Belum terdeteksi"
      },
      {
        "id": "photo",
        "kind": "file",
        "x": 650,
        "y": 265,
        "w": 215,
        "h": 130,
        "text": "foto-latihan.jpg",
        "detail": "240 KB"
      },
      {
        "id": "folder",
        "kind": "folder",
        "x": 940,
        "y": 265,
        "w": 215,
        "h": 130,
        "text": "ECC-Latihan",
        "detail": "Folder tujuan"
      },
      {
        "id": "wireless",
        "kind": "button",
        "x": 650,
        "y": 440,
        "w": 500,
        "h": 65,
        "text": "Transfer nirkabel",
        "detail": "Jika diizinkan dan didukung"
      },
      {
        "id": "status",
        "kind": "status",
        "x": 70,
        "y": 590,
        "w": 1140,
        "h": 90,
        "text": "Pindahkan hanya berkas latihan",
        "detail": "Gunakan file dummy, bukan foto pribadi."
      }
    ],
    "links": [
      {
        "id": "usb",
        "source": "phone",
        "target": "pc",
        "visible": false
      },
      {
        "id": "copy",
        "source": "photo",
        "target": "folder",
        "visible": false,
        "dashed": true
      }
    ],
    "steps": [
      {
        "action": "highlight",
        "target": "phone",
        "caption": "Sambungkan kabel USB yang mendukung transfer data.",
        "patch": {
          "phone": {
            "detail": "USB tersambung"
          }
        },
        "durationMs": 2400,
        "link": "usb"
      },
      {
        "action": "click",
        "target": "mode",
        "caption": "Buka mode USB pada HP dan pilih File transfer.",
        "patch": {
          "phone": {
            "detail": "USB mode: File transfer"
          },
          "device": {
            "detail": "Perangkat terdeteksi",
            "tone": "green"
          },
          "mode": {
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "device",
        "caption": "Di file manager, buka perangkat lalu folder foto latihan.",
        "patch": {
          "photo": {
            "tone": "blue"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "drag",
        "target": "folder",
        "caption": "Salin foto latihan dari penyimpanan HP ke folder PC.",
        "patch": {
          "folder": {
            "detail": "foto-latihan.jpg · 240 KB",
            "tone": "green"
          },
          "status": {
            "text": "Salinan berhasil",
            "detail": "Nama dan ukuran sumber serta tujuan sama."
          }
        },
        "durationMs": 2400,
        "source": "photo",
        "link": "copy"
      },
      {
        "action": "highlight",
        "target": "wireless",
        "caption": "Alternatif: transfer nirkabel yang diizinkan; cek kompatibilitas.",
        "patch": {},
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "folder",
        "caption": "Bandingkan nama dan ukuran hasil transfer.",
        "patch": {},
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.007",
    "title": "Printer Operation",
    "source": "tab ECC-01, baris 19.",
    "objective": "Mengenal jenis printer, fungsi tombol, cara menghidupkan dan mengoperasikan printer.",
    "scenario": "Sorot power, baki kertas, indikator dan keluaran; masukkan kertas sesuai panduan model; nyalakan; tunggu Ready.",
    "practice": "Identifikasi tombol/indikator printer lab dan siapkan satu lembar uji.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "printer",
        "kind": "printer",
        "x": 190,
        "y": 115,
        "w": 650,
        "h": 435,
        "text": "Printer latihan",
        "detail": "Ilustrasi inkjet / laser umum"
      },
      {
        "id": "tray",
        "kind": "paper",
        "x": 350,
        "y": 425,
        "w": 325,
        "h": 100,
        "text": "Baki kertas",
        "detail": "Kosong"
      },
      {
        "id": "power",
        "kind": "button",
        "x": 660,
        "y": 180,
        "w": 135,
        "h": 60,
        "text": "Power",
        "detail": "OFF"
      },
      {
        "id": "light",
        "kind": "status",
        "x": 660,
        "y": 260,
        "w": 135,
        "h": 65,
        "text": "Indikator",
        "detail": "Off"
      },
      {
        "id": "output",
        "kind": "paper",
        "x": 360,
        "y": 325,
        "w": 255,
        "h": 82,
        "text": "Keluaran",
        "detail": ""
      },
      {
        "id": "paper",
        "kind": "paper",
        "x": 80,
        "y": 400,
        "w": 140,
        "h": 100,
        "text": "A4",
        "detail": "Kertas uji"
      },
      {
        "id": "types",
        "kind": "panel",
        "x": 910,
        "y": 115,
        "w": 295,
        "h": 435,
        "text": "Jenis printer",
        "detail": "Inkjet menggunakan tinta; laser menggunakan toner."
      },
      {
        "id": "status",
        "kind": "status",
        "x": 70,
        "y": 590,
        "w": 1140,
        "h": 90,
        "text": "Siapkan printer",
        "detail": "Ikuti petunjuk model fisik yang digunakan."
      }
    ],
    "links": [],
    "steps": [
      {
        "action": "highlight",
        "target": "types",
        "caption": "Kenali jenis: inkjet (tinta) dan laser (toner).",
        "patch": {},
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "tray",
        "caption": "Baki menjadi tempat kertas masuk.",
        "patch": {},
        "durationMs": 2400
      },
      {
        "action": "drag",
        "target": "tray",
        "caption": "Tempatkan satu lembar A4 sesuai panduan model printer.",
        "patch": {
          "tray": {
            "detail": "A4 siap",
            "tone": "green"
          }
        },
        "durationMs": 2400,
        "source": "paper"
      },
      {
        "action": "click",
        "target": "power",
        "caption": "Tekan tombol Power sesuai petunjuk model.",
        "patch": {
          "power": {
            "detail": "ON",
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "light",
        "caption": "Tunggu indikator Ready; jangan mencetak saat masih pemanasan.",
        "patch": {
          "light": {
            "text": "Ready",
            "detail": "Siap cetak",
            "tone": "green"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "output",
        "caption": "Area keluaran menampung kertas yang sudah dicetak.",
        "patch": {
          "status": {
            "text": "Printer siap",
            "detail": "Guru dapat mengarahkan uji cetak fisik."
          }
        },
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.008",
    "title": "Printer Installation",
    "source": "tab ECC-01, baris 20.",
    "objective": "Menghubungkan printer ke komputer dan melakukan instalasi driver.",
    "scenario": "Hubungkan printer, buka pengaturan printer, pilih Add device; pilih printer uji; bila driver diperlukan gunakan sumber resmi sesuai model; cetak test page.",
    "practice": "Dengan guru, pasang printer uji atau demonstrasikan pada simulasi dan cek test page.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "printer",
        "kind": "printer",
        "x": 65,
        "y": 115,
        "w": 340,
        "h": 290,
        "text": "Printer uji",
        "detail": "Belum ditambahkan"
      },
      {
        "id": "usb",
        "kind": "button",
        "x": 85,
        "y": 435,
        "w": 300,
        "h": 65,
        "text": "USB / jaringan",
        "detail": "Koneksi sesuai model"
      },
      {
        "id": "settings",
        "kind": "panel",
        "x": 455,
        "y": 85,
        "w": 755,
        "h": 480,
        "text": "Printers & scanners",
        "detail": "Simulasi pengaturan Windows 10"
      },
      {
        "id": "add",
        "kind": "button",
        "x": 500,
        "y": 160,
        "w": 665,
        "h": 65,
        "text": "Add a printer or scanner",
        "detail": ""
      },
      {
        "id": "found",
        "kind": "button",
        "x": 500,
        "y": 245,
        "w": 665,
        "h": 65,
        "text": "ECC-PRINTER (demo)",
        "detail": "Belum terdeteksi"
      },
      {
        "id": "driver",
        "kind": "button",
        "x": 500,
        "y": 330,
        "w": 665,
        "h": 65,
        "text": "Driver resmi",
        "detail": "Sesuai merek/model"
      },
      {
        "id": "test",
        "kind": "button",
        "x": 500,
        "y": 415,
        "w": 665,
        "h": 65,
        "text": "Print a test page",
        "detail": "Simulasi saja"
      },
      {
        "id": "status",
        "kind": "status",
        "x": 70,
        "y": 595,
        "w": 1140,
        "h": 85,
        "text": "Instalasi dalam pengawasan guru",
        "detail": "Jangan mengunduh driver dari sumber tidak dikenal."
      }
    ],
    "links": [
      {
        "id": "printer-link",
        "source": "printer",
        "target": "settings",
        "visible": false
      }
    ],
    "steps": [
      {
        "action": "click",
        "target": "usb",
        "caption": "Hubungkan printer melalui USB atau jaringan sesuai model.",
        "patch": {
          "printer": {
            "detail": "Tersambung"
          }
        },
        "durationMs": 2400,
        "link": "printer-link"
      },
      {
        "action": "click",
        "target": "add",
        "caption": "Pada Windows 10, cari Printers & scanners lalu pilih Add a printer or scanner.",
        "patch": {
          "found": {
            "detail": "Perangkat ditemukan",
            "tone": "blue"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "found",
        "caption": "Pilih printer uji yang benar.",
        "patch": {
          "found": {
            "detail": "ECC-PRINTER dipilih",
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "driver",
        "caption": "Jika driver diperlukan, gunakan situs resmi produsen sesuai model dan izin guru.",
        "patch": {
          "driver": {
            "detail": "Driver sesuai model",
            "tone": "green"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "test",
        "caption": "Jalankan test page pada simulasi; cetak fisik hanya dengan izin.",
        "patch": {
          "printer": {
            "detail": "Test page simulasi berhasil",
            "tone": "green"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "status",
        "caption": "Verifikasi printer siap digunakan.",
        "patch": {
          "status": {
            "text": "Printer uji siap",
            "detail": "Tidak ada driver dipasang atau dokumen dicetak oleh website."
          }
        },
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.009",
    "title": "Print Settings",
    "source": "tab ECC-01, baris 21.",
    "objective": "Mengatur ukuran kertas, orientasi, jumlah salinan, halaman, warna dan pencetakan dua sisi.",
    "scenario": "Pilih printer, paper size, portrait/landscape, page range, copies, color/grayscale dan duplex jika didukung; lihat ringkasan.",
    "practice": "Atur halaman 2 saja, A4, 1 salinan hitam putih; jangan cetak sampai guru setuju.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "panel",
        "kind": "panel",
        "x": 60,
        "y": 85,
        "w": 715,
        "h": 480,
        "text": "Pengaturan cetak",
        "detail": "Dialog latihan — bukan UI aplikasi asli"
      },
      {
        "id": "printer",
        "kind": "button",
        "x": 105,
        "y": 155,
        "w": 310,
        "h": 58,
        "text": "Printer",
        "detail": "ECC-PRINTER"
      },
      {
        "id": "size",
        "kind": "button",
        "x": 435,
        "y": 155,
        "w": 290,
        "h": 58,
        "text": "Paper size",
        "detail": "Letter"
      },
      {
        "id": "orient",
        "kind": "button",
        "x": 105,
        "y": 235,
        "w": 310,
        "h": 58,
        "text": "Orientation",
        "detail": "Portrait"
      },
      {
        "id": "pages",
        "kind": "button",
        "x": 435,
        "y": 235,
        "w": 290,
        "h": 58,
        "text": "Pages",
        "detail": "All 1–3"
      },
      {
        "id": "copies",
        "kind": "button",
        "x": 105,
        "y": 315,
        "w": 310,
        "h": 58,
        "text": "Copies",
        "detail": "2"
      },
      {
        "id": "color",
        "kind": "button",
        "x": 435,
        "y": 315,
        "w": 290,
        "h": 58,
        "text": "Color mode",
        "detail": "Color"
      },
      {
        "id": "duplex",
        "kind": "button",
        "x": 105,
        "y": 395,
        "w": 620,
        "h": 66,
        "text": "Two-sided",
        "detail": "Off (jika printer mendukung)"
      },
      {
        "id": "preview",
        "kind": "paper",
        "x": 850,
        "y": 110,
        "w": 315,
        "h": 440,
        "text": "Dokumen — 3 halaman",
        "detail": "Preview: halaman 1–3"
      },
      {
        "id": "status",
        "kind": "status",
        "x": 70,
        "y": 590,
        "w": 1140,
        "h": 90,
        "text": "Konfigurasi awal",
        "detail": "Jangan mencetak sebelum guru menyetujui."
      }
    ],
    "links": [],
    "steps": [
      {
        "action": "click",
        "target": "printer",
        "caption": "Pilih printer tujuan yang benar.",
        "patch": {
          "printer": {
            "detail": "ECC-PRINTER terpilih",
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "size",
        "caption": "Pilih A4 agar sesuai kertas latihan.",
        "patch": {
          "size": {
            "detail": "A4",
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "orient",
        "caption": "Bandingkan Portrait dan Landscape.",
        "patch": {
          "orient": {
            "detail": "Landscape",
            "tone": "selected"
          },
          "preview": {
            "detail": "Pratinjau landscape",
            "layout": "landscape"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "orient",
        "caption": "Untuk tugas ini, kembalikan Portrait.",
        "patch": {
          "orient": {
            "detail": "Portrait"
          },
          "preview": {
            "detail": "Pratinjau portrait",
            "layout": "portrait"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "pages",
        "caption": "Pilih halaman 2 saja, bukan seluruh dokumen.",
        "patch": {
          "pages": {
            "detail": "2",
            "tone": "selected"
          },
          "preview": {
            "text": "Dokumen — halaman 2",
            "detail": "1 halaman dipilih"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "copies",
        "caption": "Atur jumlah salinan menjadi 1.",
        "patch": {
          "copies": {
            "detail": "1",
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "color",
        "caption": "Pilih grayscale atau black & white jika tersedia.",
        "patch": {
          "color": {
            "detail": "Black & white",
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "duplex",
        "caption": "Duplex hanya jika perangkat mendukung. Untuk satu halaman, tidak diperlukan.",
        "patch": {
          "duplex": {
            "detail": "Off · satu halaman"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "status",
        "caption": "Periksa ringkasan sebelum mencetak.",
        "patch": {
          "status": {
            "text": "A4 · Portrait · halaman 2 · 1 salinan · B/W",
            "detail": "Tunggu persetujuan instruktur."
          }
        },
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.010",
    "title": "Print Preview",
    "source": "tab ECC-01, baris 22.",
    "objective": "Memeriksa tata letak dan hasil dokumen sebelum dicetak.",
    "scenario": "Buka Print Preview; periksa tepi dan jumlah halaman; ubah orientasi/skala bila diperlukan; lihat kembali.",
    "practice": "Perbaiki dokumen contoh hingga semua isi masuk halaman tanpa terpotong.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "settings",
        "kind": "panel",
        "x": 70,
        "y": 90,
        "w": 500,
        "h": 460,
        "text": "Print Preview",
        "detail": "Sebelum mencetak"
      },
      {
        "id": "open",
        "kind": "button",
        "x": 110,
        "y": 170,
        "w": 420,
        "h": 65,
        "text": "Open preview",
        "detail": ""
      },
      {
        "id": "margin",
        "kind": "button",
        "x": 110,
        "y": 260,
        "w": 420,
        "h": 65,
        "text": "Margins",
        "detail": "Normal"
      },
      {
        "id": "orient",
        "kind": "button",
        "x": 110,
        "y": 350,
        "w": 420,
        "h": 65,
        "text": "Orientation / scaling",
        "detail": "Portrait · 100%"
      },
      {
        "id": "pages",
        "kind": "status",
        "x": 110,
        "y": 445,
        "w": 420,
        "h": 65,
        "text": "Page count",
        "detail": "2 halaman"
      },
      {
        "id": "sheet",
        "kind": "paper",
        "x": 700,
        "y": 100,
        "w": 400,
        "h": 450,
        "text": "Laporan stok",
        "detail": "Kolom kanan terpotong",
        "layout": "portrait",
        "clipped": true
      },
      {
        "id": "status",
        "kind": "status",
        "x": 70,
        "y": 590,
        "w": 1140,
        "h": 90,
        "text": "Periksa pratinjau",
        "detail": "Perhatikan tepi, jumlah halaman dan keterbacaan."
      }
    ],
    "links": [],
    "steps": [
      {
        "action": "click",
        "target": "open",
        "caption": "Buka pratinjau cetak dokumen.",
        "patch": {
          "sheet": {
            "tone": "blue"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "sheet",
        "caption": "Kolom kanan melewati batas halaman.",
        "patch": {
          "status": {
            "text": "Masalah: konten terpotong",
            "detail": "Jangan cetak sebelum diperbaiki."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "pages",
        "caption": "Periksa jumlah halaman; tabel lebar dapat terpecah.",
        "patch": {},
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "orient",
        "caption": "Coba Landscape dan skala fit width bila tersedia.",
        "patch": {
          "orient": {
            "detail": "Landscape · Fit width",
            "tone": "selected"
          },
          "sheet": {
            "layout": "landscape",
            "clipped": false,
            "detail": "Semua kolom terlihat",
            "tone": "green"
          },
          "pages": {
            "detail": "1 halaman"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "margin",
        "caption": "Pastikan margin tetap memadai dan teks tidak terlalu kecil.",
        "patch": {},
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "sheet",
        "caption": "Periksa lagi: seluruh tabel masuk satu halaman.",
        "patch": {
          "status": {
            "text": "Pratinjau diperbaiki",
            "detail": "Konten lengkap dan tetap terbaca."
          }
        },
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.011",
    "title": "Print Queue Management",
    "source": "tab ECC-01, baris 23.",
    "objective": "Melihat antrean pencetakan, membatalkan dan melanjutkan proses pencetakan.",
    "scenario": "Buka queue printer; sorot nama job dan status; pause/resume bila tersedia; cancel hanya job latihan.",
    "practice": "Batalkan antrean simulasi berjudul TEST-ECC dan pastikan job lain tidak terganggu.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "queue",
        "kind": "panel",
        "x": 75,
        "y": 100,
        "w": 1130,
        "h": 450,
        "text": "Antrean printer latihan",
        "detail": "ECC-PRINTER · Queue"
      },
      {
        "id": "open",
        "kind": "button",
        "x": 115,
        "y": 160,
        "w": 320,
        "h": 65,
        "text": "Open queue",
        "detail": ""
      },
      {
        "id": "job1",
        "kind": "row",
        "x": 115,
        "y": 250,
        "w": 1050,
        "h": 70,
        "text": "LAPORAN-LATIHAN.pdf",
        "detail": "Waiting · 3 halaman"
      },
      {
        "id": "job2",
        "kind": "row",
        "x": 115,
        "y": 335,
        "w": 1050,
        "h": 70,
        "text": "TEST-ECC.pdf",
        "detail": "Printing · 1 halaman",
        "tone": "blue"
      },
      {
        "id": "pause",
        "kind": "button",
        "x": 115,
        "y": 440,
        "w": 315,
        "h": 65,
        "text": "Pause",
        "detail": "Job terpilih"
      },
      {
        "id": "resume",
        "kind": "button",
        "x": 480,
        "y": 440,
        "w": 315,
        "h": 65,
        "text": "Resume",
        "detail": "Job terpilih"
      },
      {
        "id": "cancel",
        "kind": "button",
        "x": 845,
        "y": 440,
        "w": 315,
        "h": 65,
        "text": "Cancel",
        "detail": "Job terpilih"
      },
      {
        "id": "status",
        "kind": "status",
        "x": 75,
        "y": 590,
        "w": 1130,
        "h": 90,
        "text": "Pilih job yang tepat",
        "detail": "Jangan membatalkan pekerjaan orang lain."
      }
    ],
    "links": [],
    "steps": [
      {
        "action": "click",
        "target": "open",
        "caption": "Buka antrean printer yang digunakan.",
        "patch": {
          "status": {
            "text": "Antrean terbuka",
            "detail": "Dua job contoh tersedia."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "job2",
        "caption": "Pilih TEST-ECC, bukan laporan lain.",
        "patch": {
          "job2": {
            "tone": "selected"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "pause",
        "caption": "Pause hanya job latihan bila fitur tersedia.",
        "patch": {
          "job2": {
            "detail": "Paused · 1 halaman"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "resume",
        "caption": "Resume untuk melanjutkan job yang sama.",
        "patch": {
          "job2": {
            "detail": "Printing · 1 halaman"
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "cancel",
        "caption": "Cancel hanya TEST-ECC pada simulasi ini.",
        "patch": {
          "job2": {
            "detail": "Canceled · tidak dicetak",
            "tone": "muted"
          },
          "status": {
            "text": "TEST-ECC dibatalkan",
            "detail": "LAPORAN-LATIHAN tetap Waiting."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "job1",
        "caption": "Verifikasi antrean lain tetap tidak berubah.",
        "patch": {},
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.012",
    "title": "Printer Consumables",
    "source": "tab ECC-01, baris 24.",
    "objective": "Mengenal tinta, toner, cartridge serta cara mengisi dan menggantinya.",
    "scenario": "Bandingkan tinta/toner, indikator level, posisi cartridge; tampilkan langkah konseptual mengikuti manual model, tanpa menyentuh bagian panas.",
    "practice": "Sebutkan bahan habis pakai printer lab dan identifikasi indikatornya.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "ink",
        "kind": "cartridge",
        "x": 100,
        "y": 125,
        "w": 380,
        "h": 285,
        "text": "Inkjet cartridge",
        "detail": "Tinta cair",
        "tone": "blue"
      },
      {
        "id": "toner",
        "kind": "cartridge",
        "x": 790,
        "y": 125,
        "w": 390,
        "h": 285,
        "text": "Laser toner",
        "detail": "Serbuk toner",
        "tone": "muted"
      },
      {
        "id": "printer",
        "kind": "printer",
        "x": 505,
        "y": 175,
        "w": 240,
        "h": 205,
        "text": "Printer",
        "detail": "Posisi cartridge berbeda tiap model"
      },
      {
        "id": "level",
        "kind": "meter",
        "x": 110,
        "y": 460,
        "w": 1060,
        "h": 75,
        "text": "Indikator bahan habis pakai",
        "detail": "20%",
        "value": 20
      },
      {
        "id": "status",
        "kind": "status",
        "x": 70,
        "y": 590,
        "w": 1140,
        "h": 90,
        "text": "Tinta ≠ toner",
        "detail": "Ikuti manual produsen; jangan sentuh bagian panas."
      }
    ],
    "links": [],
    "steps": [
      {
        "action": "highlight",
        "target": "ink",
        "caption": "Inkjet menggunakan tinta cair dan cartridge/tangki sesuai tipe.",
        "patch": {
          "status": {
            "text": "INKJET",
            "detail": "Gunakan tinta yang sesuai model."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "toner",
        "caption": "Laser menggunakan toner; tidak sama dengan tinta cair.",
        "patch": {
          "status": {
            "text": "LASER",
            "detail": "Gunakan toner sesuai model; perhatikan peringatan panas."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "level",
        "caption": "Periksa indikator level consumable pada printer atau driver.",
        "patch": {},
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "printer",
        "caption": "Lokasi dan urutan penggantian cartridge berbeda-beda.",
        "patch": {
          "status": {
            "text": "Ikuti manual resmi model",
            "detail": "Matikan / tunggu sesuai manual; guru menangani komponen fisik."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "level",
        "caption": "Setelah penggantian yang benar, periksa status level dan uji cetak sesuai panduan.",
        "patch": {
          "level": {
            "detail": "Indikator setelah perawatan (contoh) · 100%",
            "value": 100
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "status",
        "caption": "Jangan menyentuh bagian panas atau membuka cartridge sembarangan.",
        "patch": {},
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  },
  {
    "id": "ECC-01.02.013",
    "title": "Basic Printer Troubleshooting",
    "source": "tab ECC-01, baris 25.",
    "objective": "Menangani kertas macet, printer offline dan hasil cetak kurang jelas.",
    "scenario": "Pilih kasus offline: cek power/koneksi; paper jam: hentikan dan ikuti manual, jangan menarik paksa; cetak pudar: cek level dan test page.",
    "practice": "Diagnosa 3 kartu kasus dan pilih langkah aman pertama; guru menangani fisik.",
    "canvas": [
      1280,
      720
    ],
    "nodes": [
      {
        "id": "printer",
        "kind": "printer",
        "x": 85,
        "y": 135,
        "w": 420,
        "h": 365,
        "text": "Printer latihan",
        "detail": "Pilih kasus"
      },
      {
        "id": "cases",
        "kind": "panel",
        "x": 555,
        "y": 85,
        "w": 650,
        "h": 455,
        "text": "Diagnostik dasar",
        "detail": "Latihan pemecahan masalah"
      },
      {
        "id": "offline",
        "kind": "button",
        "x": 595,
        "y": 165,
        "w": 570,
        "h": 70,
        "text": "Printer offline",
        "detail": "Periksa daya dan koneksi"
      },
      {
        "id": "jam",
        "kind": "button",
        "x": 595,
        "y": 260,
        "w": 570,
        "h": 70,
        "text": "Paper jam",
        "detail": "Hentikan dan ikuti manual"
      },
      {
        "id": "faded",
        "kind": "button",
        "x": 595,
        "y": 355,
        "w": 570,
        "h": 70,
        "text": "Cetak pudar",
        "detail": "Periksa level bahan habis pakai"
      },
      {
        "id": "check",
        "kind": "status",
        "x": 595,
        "y": 455,
        "w": 570,
        "h": 62,
        "text": "Langkah aman pertama",
        "detail": ""
      },
      {
        "id": "status",
        "kind": "status",
        "x": 70,
        "y": 590,
        "w": 1140,
        "h": 90,
        "text": "Diagnosa tiga kasus",
        "detail": "Guru menangani fisik dan tindakan berisiko."
      }
    ],
    "links": [],
    "steps": [
      {
        "action": "click",
        "target": "offline",
        "caption": "Offline: cek printer menyala dan koneksi sesuai model.",
        "patch": {
          "printer": {
            "detail": "OFFLINE",
            "tone": "warning"
          },
          "check": {
            "text": "Cek power + kabel/Wi-Fi",
            "detail": "Pastikan perangkat benar."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "check",
        "caption": "Jika penyebab tidak jelas, minta bantuan instruktur.",
        "patch": {
          "status": {
            "text": "Offline → periksa koneksi",
            "detail": "Jangan mengubah pengaturan jaringan tanpa izin."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "jam",
        "caption": "Paper jam: hentikan job dan ikuti petunjuk produsen.",
        "patch": {
          "printer": {
            "detail": "PAPER JAM",
            "tone": "warning"
          },
          "check": {
            "text": "Hentikan, ikuti manual",
            "detail": "Jangan menarik paksa atau menyentuh bagian panas."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "check",
        "caption": "Guru menangani kertas macet secara aman.",
        "patch": {
          "status": {
            "text": "Paper jam → hentikan",
            "detail": "Jangan membongkar printer tanpa pengawasan."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "click",
        "target": "faded",
        "caption": "Cetak pudar: cek level tinta/toner dan petunjuk perawatan.",
        "patch": {
          "printer": {
            "detail": "CETAK PUDAR",
            "tone": "warning"
          },
          "check": {
            "text": "Periksa level + test page",
            "detail": "Ikuti prosedur model."
          }
        },
        "durationMs": 2400
      },
      {
        "action": "highlight",
        "target": "status",
        "caption": "Pilih tindakan aman pertama sesuai gejala.",
        "patch": {
          "status": {
            "text": "Diagnostik selesai",
            "detail": "Offline: koneksi · Jam: hentikan · Pudar: level/test page."
          }
        },
        "durationMs": 2400
      }
    ],
    "visualStatus": "detailed-original-simulation; browser/lab validation pending"
  }
];

export const ECC_PROTOTYPE_SIMULATIONS: EccPrototypeLesson[] = [
  {
    "id": "ECC-01.01.003",
    "title": "Posisi jari pada Home Row",
    "asset": "keyboard",
    "subtitle": "Babak contoh — tombol dasar, F dan J, latihan mengetik",
    "practice": "Tempatkan jari kiri di A–S–D–F, kanan di J–K–L–; dan ibu jari pada spasi. Ketik asdf jkl; tiga kali tanpa melihat keyboard.",
    "steps": [
      {
        "action": "highlight",
        "target": "K-F",
        "caption": "Temukan tombol F yang memiliki tonjolan sebagai patokan telunjuk kiri."
      },
      {
        "action": "highlight",
        "target": "K-J",
        "caption": "Temukan tombol J sebagai patokan telunjuk kanan."
      },
      {
        "action": "key",
        "target": "K-A",
        "keys": "A S D F",
        "caption": "Letakkan keempat jari kiri pada A, S, D dan F.",
        "state": {
          "keys": [
            "A",
            "S",
            "D",
            "F"
          ],
          "hint": "Jari kiri: A · S · D · F"
        }
      },
      {
        "action": "key",
        "target": "K-J",
        "keys": "J K L ;",
        "caption": "Letakkan keempat jari kanan pada J, K, L dan titik koma.",
        "state": {
          "keys": [
            "A",
            "S",
            "D",
            "F",
            "J",
            "K",
            "L",
            ";"
          ],
          "hint": "Kedua tangan berada pada home row."
        }
      },
      {
        "action": "key",
        "target": "K-SPASI",
        "keys": "Space",
        "caption": "Ibu jari menekan spasi. Pertahankan jari lainnya di posisi dasar.",
        "state": {
          "keys": [
            "SPASI"
          ],
          "hint": "Ibu jari pada spasi."
        }
      },
      {
        "action": "type",
        "target": "TYPING",
        "text": "asdf jkl;",
        "caption": "Ketik pola home row dan periksa hasil di layar.",
        "state": {
          "keys": [],
          "hint": "Hasil latihan: asdf jkl;"
        }
      }
    ]
  },
  {
    "id": "ECC-01.04.006",
    "title": "Rename file dan folder",
    "asset": "files",
    "subtitle": "Babak contoh — mengganti nama dengan F2",
    "practice": "Di folder latihan Windows, pilih salinan dokumen, tekan F2 dan beri nama Surat-undangan-v02.docx tanpa mengubah ekstensi.",
    "steps": [
      {
        "action": "move",
        "target": "FILE-1",
        "caption": "Cari file yang akan diberi nama lebih jelas."
      },
      {
        "action": "click",
        "target": "FILE-1",
        "caption": "Klik sekali untuk memilih file, bukan membuka file.",
        "state": {
          "selected": true
        }
      },
      {
        "action": "key",
        "target": "FILE-1",
        "keys": "F2",
        "caption": "Tekan F2. Nama file masuk mode edit; pertahankan ekstensi .docx.",
        "state": {
          "editing": true
        }
      },
      {
        "action": "type",
        "target": "FILE-NAME",
        "text": "Surat-undangan-v02.docx",
        "caption": "Ketik nama baru yang terstruktur beserta ekstensi yang tetap sama.",
        "state": {
          "editing": true
        }
      },
      {
        "action": "key",
        "target": "FILE-1",
        "keys": "Enter",
        "caption": "Tekan Enter untuk mengonfirmasi. File tetap berada di folder yang sama.",
        "state": {
          "editing": false,
          "selected": true
        }
      }
    ]
  },
  {
    "id": "ECC-02.01.004",
    "title": "Cell Selection & Navigation",
    "asset": "sheet",
    "subtitle": "Babak contoh — blok B2:D4 dengan mouse, keyboard, Name Box",
    "practice": "Di Excel asli, blok B2:D5 dengan drag mouse, Shift + panah, dan alamat pada Name Box; pastikan area yang terpilih sama.",
    "steps": [
      {
        "action": "move",
        "target": "B2",
        "caption": "Arahkan kursor ke sel B2 sebagai titik awal."
      },
      {
        "action": "click",
        "target": "B2",
        "caption": "Klik sel B2 dan pertahankan sebagai titik awal seleksi.",
        "state": {
          "range": "B2:B2",
          "name": "B2"
        }
      },
      {
        "action": "drag",
        "from": "B2",
        "to": "D4",
        "caption": "Tahan klik kiri dan geser ke D4. Sorotan mengikuti gerak kursor.",
        "state": {
          "range": "B2:D4",
          "name": "B2:D4"
        }
      },
      {
        "action": "click",
        "target": "B2",
        "caption": "Untuk cara keyboard, klik B2 agar kembali ke titik awal.",
        "state": {
          "range": "B2:B2",
          "name": "B2"
        }
      },
      {
        "action": "key",
        "target": "B2",
        "keys": "Shift + → → ↓ ↓",
        "caption": "Tahan Shift. Tekan panah kanan dua kali dan bawah dua kali.",
        "state": {
          "range": "B2:D4",
          "name": "B2:D4"
        }
      },
      {
        "action": "click",
        "target": "NAME",
        "caption": "Cara lainnya: klik Name Box, kotak alamat sel.",
        "state": {
          "range": "B2:D4",
          "name": ""
        }
      },
      {
        "action": "type",
        "target": "NAME",
        "text": "B2:D4",
        "caption": "Ketik alamat range B2:D4."
      },
      {
        "action": "key",
        "target": "NAME",
        "keys": "Enter",
        "caption": "Tekan Enter. Ketiga metode menghasilkan seleksi yang sama.",
        "state": {
          "range": "B2:D4",
          "name": "B2:D4"
        }
      }
    ]
  }
];

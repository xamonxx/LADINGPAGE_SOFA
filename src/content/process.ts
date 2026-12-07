import { getClaim } from './claims'

export type ProcessStep = { stepNumber: string; dayRange: string; title: string; detail: string }

export const processSteps: readonly ProcessStep[] = [
  {
    stepNumber: '01',
    dayRange: 'Hari 01 – 03',
    title: 'Pemotongan & Seleksi Rangka Kayu',
    detail:
      'Kayu jati/mahoni kiln-dried dipotong presisi dan dirangkai dengan sambungan tenon-mortise serta pengunci sudut.',
  },
  {
    stepNumber: '02',
    dayRange: 'Hari 04 – 06',
    title: 'Pemasangan Per Baja & Busa D32',
    detail:
      'Pemasangan suspensi pegas baja karbon jarak 10 cm, diikuti pelapisan busa kepadatan tinggi 32 kg/m3.',
  },
  {
    stepNumber: '03',
    dayRange: 'Hari 07 – 10',
    title: 'Penjahitan & Pelapisan Kain',
    detail:
      'Pola kain tenun anti-noda dijahit rangkap dengan jahitan welt rapi sebelum dipasang ke badan sofa.',
  },
  {
    stepNumber: '04',
    dayRange: 'Hari 11 – 12',
    title: 'Inspeksi Kualitas & Pengemasan',
    detail:
      'Pemeriksaan tingkat kerataan jahitan, ketahanan suspensi beban, serta perlindungan sudut sebelum muat armada.',
  },
  {
    stepNumber: '05',
    dayRange: 'Hari 13 – 14',
    title: 'Antar & Rakit di Ruang Tamu',
    detail:
      'Kurir internal SOVA mengirim, membawa masuk melewati akses pintu, merakit kaki kayu, dan membawa pulang sisa kemasan.',
  },
]

export function getTrialNote(): string | null {
  const trial = getClaim('home-trial-14d')
  if (!trial) return null
  return `${trial.text} ${trial.value}: tidak cocok di ruangan Anda? Armada kami menjemput kembali tanpa biaya tersembunyi.`
}

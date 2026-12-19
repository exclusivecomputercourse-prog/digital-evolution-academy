import React, { useMemo, useState } from 'react';
import {
  INDONESIA_REGION_TREE,
  OTHER_OPTION_LABEL,
} from '../data/indonesiaRegions';
import { StructuredAddress } from '../types/lms';

interface CascadedAddressFieldsProps {
  idPrefix: string;
  uppercase?: boolean;
  singleColumn?: boolean;
  value: StructuredAddress;
  onChange: (next: StructuredAddress, formattedFullAddress: string) => void;
}

export function formatStructuredAddress(addr: StructuredAddress): string {
  const parts = [
    addr.detail.trim(),
    addr.village.trim() ? `Kel/Desa ${addr.village.trim()}` : '',
    addr.district.trim() ? `Kec. ${addr.district.trim()}` : '',
    addr.regency.trim(),
    addr.province.trim(),
  ].filter(Boolean);
  return parts.join(', ');
}

export const CascadedAddressFields: React.FC<CascadedAddressFieldsProps> = ({
  idPrefix,
  uppercase = false,
  singleColumn = false,
  value,
  onChange,
}) => {
  const [customProvinceMode, setCustomProvinceMode] = useState(false);
  const [customRegencyMode, setCustomRegencyMode] = useState(false);
  const [customDistrictMode, setCustomDistrictMode] = useState(false);
  const [customVillageMode, setCustomVillageMode] = useState(false);

  const selectedProvinceObj = useMemo(
    () => INDONESIA_REGION_TREE.find((p) => p.name === value.province),
    [value.province]
  );

  const regencies = useMemo(
    () => selectedProvinceObj?.regencies ?? [],
    [selectedProvinceObj]
  );

  const selectedRegencyObj = useMemo(
    () => regencies.find((r) => r.name === value.regency),
    [regencies, value.regency]
  );

  const districts = useMemo(
    () => selectedRegencyObj?.districts ?? [],
    [selectedRegencyObj]
  );

  const selectedDistrictObj = useMemo(
    () => districts.find((d) => d.name === value.district),
    [districts, value.district]
  );

  const villages = useMemo(
    () => selectedDistrictObj?.villages ?? [],
    [selectedDistrictObj]
  );

  const emit = (next: StructuredAddress) => {
    const formatted = formatStructuredAddress(next);
    onChange(next, uppercase ? formatted.toUpperCase() : formatted);
  };

  const inputClass = `w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C] ${
    uppercase ? 'uppercase' : ''
  }`;

  return (
    <div className="space-y-3">
      <div
        className={`grid gap-3.5 ${
          singleColumn ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {/* 1. Provinsi */}
        <div>
          <label
            htmlFor={`${idPrefix}-province`}
            className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
          >
            Provinsi <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
          </label>
          {!customProvinceMode ? (
            <select
              id={`${idPrefix}-province`}
              value={value.province}
              onChange={(e) => {
                const picked = e.target.value;
                if (picked === OTHER_OPTION_LABEL) {
                  setCustomProvinceMode(true);
                  setCustomRegencyMode(true);
                  setCustomDistrictMode(true);
                  setCustomVillageMode(true);
                  emit({
                    ...value,
                    province: '',
                    regency: '',
                    district: '',
                    village: '',
                  });
                  return;
                }
                setCustomRegencyMode(false);
                setCustomDistrictMode(false);
                setCustomVillageMode(false);
                emit({
                  ...value,
                  province: picked,
                  regency: '',
                  district: '',
                  village: '',
                });
              }}
              className={inputClass}
            >
              <option value="">-- Pilih Provinsi --</option>
              {INDONESIA_REGION_TREE.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
              <option value={OTHER_OPTION_LABEL}>{OTHER_OPTION_LABEL}</option>
            </select>
          ) : (
            <input
              id={`${idPrefix}-province`}
              type="text"
              value={value.province}
              onChange={(e) => emit({ ...value, province: e.target.value })}
              placeholder="Ketik nama provinsi..."
              className={inputClass}
            />
          )}
        </div>

        {/* 2. Kabupaten / Kota */}
        <div>
          <label
            htmlFor={`${idPrefix}-regency`}
            className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
          >
            Kabupaten / Kota <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
          </label>
          {!customRegencyMode && regencies.length > 0 ? (
            <select
              id={`${idPrefix}-regency`}
              value={value.regency}
              onChange={(e) => {
                const picked = e.target.value;
                if (picked === OTHER_OPTION_LABEL) {
                  setCustomRegencyMode(true);
                  setCustomDistrictMode(true);
                  setCustomVillageMode(true);
                  emit({ ...value, regency: '', district: '', village: '' });
                  return;
                }
                setCustomDistrictMode(false);
                setCustomVillageMode(false);
                emit({ ...value, regency: picked, district: '', village: '' });
              }}
              className={inputClass}
            >
              <option value="">-- Pilih Kab / Kota --</option>
              {regencies.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              ))}
              <option value={OTHER_OPTION_LABEL}>{OTHER_OPTION_LABEL}</option>
            </select>
          ) : (
            <input
              id={`${idPrefix}-regency`}
              type="text"
              disabled={!value.province}
              value={value.regency}
              onChange={(e) => emit({ ...value, regency: e.target.value })}
              placeholder={
                value.province
                  ? 'Ketik Kabupaten / Kota...'
                  : 'Pilih Provinsi terlebih dahulu'
              }
              className={inputClass}
            />
          )}
        </div>

        {/* 3. Kecamatan */}
        <div>
          <label
            htmlFor={`${idPrefix}-district`}
            className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
          >
            Kecamatan <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
          </label>
          {!customDistrictMode && districts.length > 0 ? (
            <select
              id={`${idPrefix}-district`}
              value={value.district}
              onChange={(e) => {
                const picked = e.target.value;
                if (picked === OTHER_OPTION_LABEL) {
                  setCustomDistrictMode(true);
                  setCustomVillageMode(true);
                  emit({ ...value, district: '', village: '' });
                  return;
                }
                setCustomVillageMode(false);
                emit({ ...value, district: picked, village: '' });
              }}
              className={inputClass}
            >
              <option value="">-- Pilih Kecamatan --</option>
              {districts.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
              <option value={OTHER_OPTION_LABEL}>{OTHER_OPTION_LABEL}</option>
            </select>
          ) : (
            <input
              id={`${idPrefix}-district`}
              type="text"
              disabled={!value.regency}
              value={value.district}
              onChange={(e) => emit({ ...value, district: e.target.value })}
              placeholder={
                value.regency
                  ? 'Ketik nama Kecamatan...'
                  : 'Pilih Kab/Kota terlebih dahulu'
              }
              className={inputClass}
            />
          )}
        </div>

        {/* 4. Kelurahan / Desa */}
        <div>
          <label
            htmlFor={`${idPrefix}-village`}
            className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
          >
            Kelurahan / Desa <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
          </label>
          {!customVillageMode && villages.length > 0 ? (
            <select
              id={`${idPrefix}-village`}
              value={value.village}
              onChange={(e) => {
                const picked = e.target.value;
                if (picked === OTHER_OPTION_LABEL) {
                  setCustomVillageMode(true);
                  emit({ ...value, village: '' });
                  return;
                }
                emit({ ...value, village: picked });
              }}
              className={inputClass}
            >
              <option value="">-- Pilih Kelurahan / Desa --</option>
              {villages.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
              <option value={OTHER_OPTION_LABEL}>{OTHER_OPTION_LABEL}</option>
            </select>
          ) : (
            <input
              id={`${idPrefix}-village`}
              type="text"
              disabled={!value.district}
              value={value.village}
              onChange={(e) => emit({ ...value, village: e.target.value })}
              placeholder={
                value.district
                  ? 'Ketik Kelurahan / Desa...'
                  : 'Pilih Kecamatan terlebih dahulu'
              }
              className={inputClass}
            />
          )}
        </div>
      </div>

      {/* 5. Detail Jalan, No Rumah, RT/RW */}
      <div>
        <label
          htmlFor={`${idPrefix}-detail`}
          className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
        >
          Detail Alamat (Nama Jalan, No. Rumah, RT/RW) <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
        </label>
        <input
          id={`${idPrefix}-detail`}
          type="text"
          value={value.detail}
          onChange={(e) => emit({ ...value, detail: e.target.value })}
          placeholder="Contoh: Jl. Raya Puncak Km. 15 No. 8 RT 02/RW 04"
          className={inputClass}
        />
      </div>
    </div>
  );
};

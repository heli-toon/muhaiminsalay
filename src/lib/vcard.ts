/**
 * Standards-compliant vCard 3.0 builder and downloader for Salay Abdul Muhaimin Kanton.
 */

export interface VCardContact {
  fullName: string;
  firstName: string;
  lastName: string;
  title: string;
  organization: string;
  email: string;
  phone: string;
  website: string;
  city: string;
  country: string;
  note: string;
}

export const MUHAIMIN_VCARD: VCardContact = {
  fullName: 'Salay Abdul Muhaimin Kanton',
  firstName: 'Abdul Muhaimin',
  lastName: 'Salay Kanton',
  title: 'Full-Stack Developer & Desktop Systems Creator',
  organization: 'Salayverse',
  email: 'muhaiminsalay@gmail.com',
  phone: '+233535760503',
  website: 'https://www.muhaiminsalay.tech',
  city: 'Accra',
  country: 'Ghana',
  note: 'Full-stack web applications, APIs, React, Django, Flask, Python desktop apps, and IoT.',
};

export function buildVCardPayload(contact: VCardContact = MUHAIMIN_VCARD): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${contact.lastName};${contact.firstName};;;`,
    `FN:${contact.fullName}`,
    `ORG:${contact.organization}`,
    `TITLE:${contact.title}`,
    `TEL;TYPE=CELL,VOICE:${contact.phone}`,
    `EMAIL;TYPE=INTERNET,PREF:${contact.email}`,
    `URL:${contact.website}`,
    `ADR;TYPE=WORK:;;${contact.city};;;${contact.country}`,
    `NOTE:${contact.note}`,
    'END:VCARD',
  ];
  return lines.join('\r\n');
}

export function downloadVCard(contact: VCardContact = MUHAIMIN_VCARD): void {
  const payload = buildVCardPayload(contact);
  const blob = new Blob([payload], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Salay_Abdul_Muhaimin_Kanton.vcf';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

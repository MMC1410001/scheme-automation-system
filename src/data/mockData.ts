import { Block, DeltaEntry, MonthScheme, Region, Template, Zone } from '../types';
import { DEFAULT_PERCENT_PERIODS } from './inBillMaster';

export const DEFAULT_TEMPLATES: Template[] = [
  {
    id: 'tpl-basic',
    name: 'Standard South India Template',
    description: 'Standard scheme template for South India regions. Includes in-bill offers, value slabs, luxury/premium schemes, volume slabs, and Allwood schemes.',
    isDefault: true,
    assignedRegions: [],
    mandatorySections: ['In-Bill Offers', 'Value Slabs'],
  },
];

export const DEFAULT_ZONES: Zone[] = [
  { id: 'zone-all', name: 'All Zone' },
  { id: 'zone-north', name: 'North' },
  { id: 'zone-south', name: 'South' },
  { id: 'zone-west', name: 'West' },
  { id: 'zone-east', name: 'East' },
  { id: 'zone-central', name: 'Central' },
];

export const DEFAULT_REGIONS: Region[] = [
  // North
  { id: 'reg-delhi', name: 'Delhi', type: 'region', zoneId: 'zone-north', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-haryana', name: 'Haryana', type: 'region', zoneId: 'zone-north', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-rajasthan', name: 'Rajasthan', type: 'region', zoneId: 'zone-north', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-punjab', name: 'Punjab', type: 'region', zoneId: 'zone-north', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-hp', name: 'HP', type: 'region', zoneId: 'zone-north', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-jk', name: 'J&K', type: 'region', zoneId: 'zone-north', templateId: 'tpl-basic', isActive: true },
  { id: 'dep-jammu', name: 'Jammu Depot', type: 'depot', parentRegionId: 'reg-jk', zoneId: 'zone-north', templateId: 'tpl-basic', isActive: true },
  { id: 'dep-srinagar', name: 'Srinagar Depot', type: 'depot', parentRegionId: 'reg-jk', zoneId: 'zone-north', templateId: 'tpl-basic', isActive: true },
  // South
  { id: 'reg-kerala', name: 'Kerala', type: 'region', zoneId: 'zone-south', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-karnataka-east-east', name: 'Karnataka East', type: 'region', zoneId: 'zone-south', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-karnataka-east-west', name: 'Karnataka West', type: 'region', zoneId: 'zone-south', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-tn-north', name: 'Tamilnadu North', type: 'region', zoneId: 'zone-south', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-tn-south', name: 'Tamilnadu South', type: 'region', zoneId: 'zone-south', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-chennai', name: 'Chennai', type: 'region', zoneId: 'zone-south', templateId: 'tpl-basic', isActive: true },
  // West
  { id: 'reg-chhattisgarh', name: 'Chattisgarh', type: 'region', zoneId: 'zone-west', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-gujarat-north', name: 'Gujarat North', type: 'region', zoneId: 'zone-west', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-gujarat-south', name: 'Gujarat South', type: 'region', zoneId: 'zone-west', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-mh-north', name: 'Maharashtra North', type: 'region', zoneId: 'zone-west', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-mh-south', name: 'Maharashtra South', type: 'region', zoneId: 'zone-west', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-mumbai', name: 'Mumbai', type: 'region', zoneId: 'zone-west', templateId: 'tpl-basic', isActive: true },
  // East
  { id: 'reg-wb', name: 'West Bengal', type: 'region', zoneId: 'zone-east', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-kolkata', name: 'Kolkata', type: 'region', zoneId: 'zone-east', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-odisha', name: 'Odisha', type: 'region', zoneId: 'zone-east', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-ap', name: 'Andhra Pradesh', type: 'region', zoneId: 'zone-east', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-telangana', name: 'Telangana', type: 'region', zoneId: 'zone-east', templateId: 'tpl-basic', isActive: true },
  // Central
  { id: 'reg-up-east', name: 'UP East', type: 'region', zoneId: 'zone-central', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-up-central', name: 'UP Central', type: 'region', zoneId: 'zone-central', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-mp-west', name: 'Madhya Pradesh West', type: 'region', zoneId: 'zone-central', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-mp-east', name: 'Madhya Pradesh East', type: 'region', zoneId: 'zone-central', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-jharkhand', name: 'Jharkhand', type: 'region', zoneId: 'zone-central', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-bihar-north', name: 'Bihar North', type: 'region', zoneId: 'zone-central', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-bihar-central', name: 'Bihar Central', type: 'region', zoneId: 'zone-central', templateId: 'tpl-basic', isActive: true },
  { id: 'reg-up-west', name: 'UP West', type: 'region', zoneId: 'zone-central', templateId: 'tpl-basic', isActive: true },
];

export const DEFAULT_BLOCKS: Block[] = [
  {
    id: 'blk-intro',
    type: 'text',
    applicableRegions: [],
    content: 'Dear Business Partner,\n\nThank you for your continued support and association with Acme Paints Paints. We are pleased to share the scheme details for the current month.\n\nWe request you to go through the details carefully and leverage the benefits to maximise your earnings. We look forward to your continued patronage and wish you all the very best.\n\nWarm regards,\nAshish Jajoo\nSales Head',
  },
  {
    id: 'blk-inbill',
    type: 'table',
    preset: 'inbill',
    applicableRegions: [],
    tableTitle: 'In-Bill Offers',
    percentPeriods: DEFAULT_PERCENT_PERIODS,
    columns: [
      { id: 'col-cat', label: 'Category' },
      { id: 'col-prod', label: 'Products' },
      { id: 'col-subtype', label: 'Subtype' },
      { id: 'col-pct1', label: '1–9th' },
      { id: 'col-pct2', label: '10–20th' },
      { id: 'col-pct3', label: '21–30th' },
    ],
    rows: [
      // Luxury Emulsions — 3 rows
      {
        id: 'ib-lux-1',
        cells: {
          'col-cat': 'Luxury Emulsions',
          'col-subtype': 'Interior',
          'col-prod': '["One Pure Legend - Interior Matt","One Pure Legend - Interior Silk","One Explore WeatherGuard 15"]',
          'col-pct1': '14',
          'col-pct2': '12',
          'col-pct3': '11',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      {
        id: 'ib-lux-2',
        cells: {
          'col-cat': 'Luxury Emulsions',
          'col-subtype': 'Exterior',
          'col-prod': '["One Explore WeatherGuard","One Explore WeatherGuard Sheen"]',
          'col-pct1': '11',
          'col-pct2': '9',
          'col-pct3': '8',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      {
        id: 'ib-lux-3',
        cells: {
          'col-cat': 'Luxury Emulsions',
          'col-subtype': 'Exterior',
          'col-prod': '["One Pure Legend Interior Matt 15"]',
          'col-pct1': '2',
          'col-pct2': '0',
          'col-pct3': '0',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      // Premium Emulsions — 2 rows
      {
        id: 'ib-prem-1',
        cells: {
          'col-cat': 'Premium Emulsions',
          'col-subtype': 'Interior',
          'col-prod': '["Magnifico - Interior Emulsion","Magnifico Sheen","Magnifico Interior Emulsion 15"]',
          'col-pct1': '13',
          'col-pct2': '11',
          'col-pct3': '10',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      {
        id: 'ib-prem-2',
        cells: {
          'col-cat': 'Premium Emulsions',
          'col-subtype': 'Exterior',
          'col-prod': '["Magnifico Exterior","Style Color Premium Plus - Interior Matt","Style Color Premium Plus - Interior Silk"]',
          'col-pct1': '10',
          'col-pct2': '9',
          'col-pct3': '8',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      // Economy Emulsions — 2 rows
      {
        id: 'ib-eco-1',
        cells: {
          'col-cat': 'Economy Emulsions',
          'col-subtype': 'Interior',
          'col-prod': '["Style Color Fresh - Interior Matt","Style Color Fresh - Interior Silk","Style Super Bright - Interior Matt","Style Super Bright - Interior Silk"]',
          'col-pct1': '12',
          'col-pct2': '10',
          'col-pct3': '9',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      {
        id: 'ib-eco-2',
        cells: {
          'col-cat': 'Economy Emulsions',
          'col-subtype': 'Exterior',
          'col-prod': '["Style Color Fresh - Exterior"]',
          'col-pct1': '10',
          'col-pct2': '9',
          'col-pct3': '8',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      // Exterior Textures — 1 row
      {
        id: 'ib-ext-1',
        cells: {
          'col-cat': 'Exterior Textures',
          'col-subtype': 'Exterior',
          'col-prod': '["Shaktimaan Exterior - Smooth","Shaktimaan Exterior - Textured","Power Fit Terracotta"]',
          'col-pct1': '8',
          'col-pct2': '8',
          'col-pct3': '7',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      // AllDry Waterproofing — 2 rows
      {
        id: 'ib-dry-1',
        cells: {
          'col-cat': 'AllDry Waterproofing',
          'col-subtype': 'Exterior',
          'col-prod': '["Alldry - Smooth","Alldry - Textured"]',
          'col-pct1': '9',
          'col-pct2': '8',
          'col-pct3': '7',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      {
        id: 'ib-dry-2',
        cells: {
          'col-cat': 'AllDry Waterproofing',
          'col-subtype': 'None',
          'col-prod': '["Alldry Smooth + Alldry Textured"]',
          'col-pct1': '10',
          'col-pct2': '9',
          'col-pct3': '8',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      // Luxury Undercoats — 1 row (region-restricted)
      {
        id: 'ib-luxuc-1',
        cells: {
          'col-cat': 'Luxury Undercoats',
          'col-subtype': 'None',
          'col-prod': '["Pro Fresh Primer","Wall Primer - Premium"]',
          'col-pct1': '8',
          'col-pct2': '7',
          'col-pct3': '6',
        },
        applicableRegions: ['reg-tn-north'],
        regionalOverrides: {},
      },
      // Economy Undercoats — 1 row
      {
        id: 'ib-ecouc-1',
        cells: {
          'col-cat': 'Economy Undercoats',
          'col-subtype': 'None',
          'col-prod': '["Wall Primer - Alkali Resistant","Wall Primer - Economy"]',
          'col-pct1': '8',
          'col-pct2': '7',
          'col-pct3': '6',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      // Allwood Luxury Range — 2 rows
      {
        id: 'ib-aw-1',
        cells: {
          'col-cat': 'Allwood Luxury Range',
          'col-subtype': 'None',
          'col-prod': '["Clear Varnish","Melamine","NC Lacquer"]',
          'col-pct1': '6',
          'col-pct2': '5',
          'col-pct3': '5',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      {
        id: 'ib-aw-2',
        cells: {
          'col-cat': 'Allwood Luxury Range',
          'col-subtype': 'None',
          'col-prod': '["PU Lacquer","Polyester"]',
          'col-pct1': '7',
          'col-pct2': '6',
          'col-pct3': '5',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
      // Allwood Indian PU Color Range — 1 row
      {
        id: 'ib-awpu-1',
        cells: {
          'col-cat': 'Allwood Indian PU Color Range',
          'col-subtype': 'None',
          'col-prod': '["One Aero Spray Paint","Indian PU Color - White"]',
          'col-pct1': '5',
          'col-pct2': '4',
          'col-pct3': '4',
        },
        applicableRegions: [],
        regionalOverrides: {},
      },
    ],
  },
  {
    id: 'blk-inbill-note',
    type: 'note',
    applicableRegions: [],
    content: 'Note: Additional 9% in-bill on full truck load (14 tons) on One Explore WeatherGuard 15. This offer is applicable only on confirmed dispatch orders. All in-bill percentages are on Basic Rate (BR). Terms and conditions apply.',
  },
  {
    id: 'blk-valueslabs',
    type: 'table',
    applicableRegions: [],
    tableTitle: 'Value Slabs — CN on GSR (All Regions)',
    columns: [
      { id: 'col-gsr', label: 'GSR Range (₹)', width: '55%' },
      { id: 'col-cn', label: 'CN %', width: '45%' },
    ],
    rows: [
      { id: 'vs-1', cells: { 'col-gsr': '50,000 – 99,999', 'col-cn': '0.60%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'vs-2', cells: { 'col-gsr': '1,00,000 – 2,49,999', 'col-cn': '1.00%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'vs-3', cells: { 'col-gsr': '2,50,000 – 4,99,999', 'col-cn': '1.50%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'vs-4', cells: { 'col-gsr': '5,00,000 – 9,99,999', 'col-cn': '2.00%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'vs-5', cells: { 'col-gsr': '10,00,000 and above', 'col-cn': '2.50%' }, applicableRegions: [], regionalOverrides: {} },
    ],
  },
  {
    id: 'blk-earlybird',
    type: 'note',
    applicableRegions: [],
    content: 'Early Bird Benefit: Additional 0.50% CN on total GSR for dealers who place confirmed orders before the 10th of the month.\n\nWinter Bonanza: Additional 0.25% CN on Exterior Emulsion purchases above ₹2,00,000 GSR during the month.\n\nBoth benefits are cumulative and applicable over and above the Value Slabs CN.',
  },
  {
    id: 'blk-luxury',
    type: 'table',
    applicableRegions: [],
    tableTitle: 'Luxury Scheme — CN on Volume (Ltrs)',
    columns: [
      { id: 'col-prod', label: 'Product', width: '35%' },
      { id: 'col-slab', label: 'Volume Slab (Ltrs)', width: '35%' },
      { id: 'col-cn', label: 'CN %', width: '30%' },
    ],
    rows: [
      { id: 'lx-1', cells: { 'col-prod': 'One Pure Legend / One Explore', 'col-slab': '10 – 29 ltrs', 'col-cn': '0.75%' }, applicableRegions: [], regionalOverrides: {} },
      {
        id: 'lx-2',
        cells: { 'col-prod': 'One Pure Legend / One Explore', 'col-slab': '30 – 49 ltrs', 'col-cn': '1.75%' },
        applicableRegions: [],
        regionalOverrides: { 'reg-kerala': { 'col-cn': '5.75%' } },
      },
      {
        id: 'lx-3',
        cells: { 'col-prod': 'One Pure Legend / One Explore', 'col-slab': '50 ltrs and above', 'col-cn': '3.00%' },
        applicableRegions: [],
        regionalOverrides: { 'reg-kerala': { 'col-cn': '7.00%' } },
      },
    ],
  },
  {
    id: 'blk-premium',
    type: 'table',
    applicableRegions: [],
    tableTitle: 'Premium Scheme — CN on Volume (Ltrs)',
    columns: [
      { id: 'col-prod', label: 'Product', width: '35%' },
      { id: 'col-slab', label: 'Volume Slab (Ltrs)', width: '35%' },
      { id: 'col-cn', label: 'CN %', width: '30%' },
    ],
    rows: [
      { id: 'pm-1', cells: { 'col-prod': 'Magnifico / Style Color Premium Plus', 'col-slab': '20 – 39 ltrs', 'col-cn': '0.75%' }, applicableRegions: [], regionalOverrides: {} },
      {
        id: 'pm-2',
        cells: { 'col-prod': 'Magnifico / Style Color Premium Plus', 'col-slab': '40 – 74 ltrs', 'col-cn': '1.75%' },
        applicableRegions: [],
        regionalOverrides: { 'reg-kerala': { 'col-cn': '5.75%' } },
      },
      {
        id: 'pm-3',
        cells: { 'col-prod': 'Magnifico / Style Color Premium Plus', 'col-slab': '75 ltrs and above', 'col-cn': '3.00%' },
        applicableRegions: [],
        regionalOverrides: { 'reg-kerala': { 'col-cn': '7.00%' } },
      },
    ],
  },
  {
    id: 'blk-volslab1',
    type: 'table',
    applicableRegions: [],
    tableTitle: 'Volume Slabs — Component 1: Style Color Fresh',
    columns: [
      { id: 'col-prod', label: 'Product', width: '40%' },
      { id: 'col-slab', label: 'Volume Slab (Ltrs)', width: '35%' },
      { id: 'col-cn', label: 'CN %', width: '25%' },
    ],
    rows: [
      { id: 'vs1-1', cells: { 'col-prod': 'Style Color Fresh (Interior + Exterior)', 'col-slab': '100 – 199 ltrs', 'col-cn': '1.50%' }, applicableRegions: [], regionalOverrides: { 'reg-kerala': { 'col-cn': '2.00%' } } },
      { id: 'vs1-2', cells: { 'col-prod': 'Style Color Fresh (Interior + Exterior)', 'col-slab': '200 – 399 ltrs', 'col-cn': '2.50%' }, applicableRegions: [], regionalOverrides: { 'reg-kerala': { 'col-cn': '3.50%' } } },
      { id: 'vs1-3', cells: { 'col-prod': 'Style Color Fresh (Interior + Exterior)', 'col-slab': '400 ltrs and above', 'col-cn': '3.50%' }, applicableRegions: [], regionalOverrides: { 'reg-kerala': { 'col-cn': '5.00%' } } },
    ],
  },
  {
    id: 'blk-volslab2',
    type: 'table',
    applicableRegions: [],
    tableTitle: 'Volume Slabs — Component 2: Alldry',
    columns: [
      { id: 'col-prod', label: 'Product', width: '40%' },
      { id: 'col-slab', label: 'Volume Slab (Ltrs)', width: '35%' },
      { id: 'col-cn', label: 'CN %', width: '25%' },
    ],
    rows: [
      { id: 'vs2-1', cells: { 'col-prod': 'Alldry Smooth + Alldry Textured', 'col-slab': '200 – 499 ltrs', 'col-cn': '2.50%' }, applicableRegions: [], regionalOverrides: { 'reg-karnataka-east': { 'col-cn': '4.50%' }, 'reg-kerala': { 'col-cn': '3.00%' } } },
      { id: 'vs2-2', cells: { 'col-prod': 'Alldry Smooth + Alldry Textured', 'col-slab': '500 – 999 ltrs', 'col-cn': '4.00%' }, applicableRegions: [], regionalOverrides: { 'reg-karnataka-east': { 'col-cn': '6.00%' }, 'reg-kerala': { 'col-cn': '5.00%' } } },
      { id: 'vs2-3', cells: { 'col-prod': 'Alldry Smooth + Alldry Textured', 'col-slab': '1000 ltrs and above', 'col-cn': '5.50%' }, applicableRegions: [], regionalOverrides: { 'reg-karnataka-east': { 'col-cn': '7.50%' }, 'reg-kerala': { 'col-cn': '7.00%' } } },
    ],
  },
  {
    id: 'blk-volslab3',
    type: 'table',
    applicableRegions: [],
    tableTitle: 'Volume Slabs — Component 3: Style Super Bright',
    columns: [
      { id: 'col-prod', label: 'Product', width: '40%' },
      { id: 'col-slab', label: 'Volume Slab (Ltrs / Drums)', width: '35%' },
      { id: 'col-cn', label: 'CN % / Offer', width: '25%' },
    ],
    rows: [
      { id: 'vs3-1', cells: { 'col-prod': 'Style Super Bright Interior', 'col-slab': '150 – 299 ltrs', 'col-cn': '2.00%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'vs3-2', cells: { 'col-prod': 'Style Super Bright Interior', 'col-slab': '300 ltrs and above', 'col-cn': '3.50%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'vs3-3', cells: { 'col-prod': 'Style Super Bright 20kg Drum', 'col-slab': 'Buy 10 drums', 'col-cn': 'Get 1 drum free' }, applicableRegions: ['reg-karnataka-east'], regionalOverrides: {} },
    ],
  },
  {
    id: 'blk-volslab4',
    type: 'table',
    applicableRegions: [],
    tableTitle: 'Volume Slabs — Component 4: Shaktimaan Exterior',
    columns: [
      { id: 'col-prod', label: 'Product', width: '40%' },
      { id: 'col-slab', label: 'Volume Slab (Ltrs)', width: '35%' },
      { id: 'col-cn', label: 'CN %', width: '25%' },
    ],
    rows: [
      { id: 'vs4-1', cells: { 'col-prod': 'Shaktimaan Exterior Smooth + Textured', 'col-slab': '200 – 499 ltrs', 'col-cn': '2.00%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'vs4-2', cells: { 'col-prod': 'Shaktimaan Exterior Smooth + Textured', 'col-slab': '500 ltrs and above', 'col-cn': '3.50%' }, applicableRegions: [], regionalOverrides: {} },
    ],
  },
  {
    id: 'blk-allwood',
    type: 'table',
    applicableRegions: [],
    tableTitle: 'Allwood Schemes — Wood Finishes',
    columns: [
      { id: 'col-prod', label: 'Product', width: '45%' },
      { id: 'col-slab', label: 'Volume Slab (Ltrs)', width: '30%' },
      { id: 'col-cn', label: 'CN %', width: '25%' },
    ],
    rows: [
      { id: 'aw-1', cells: { 'col-prod': 'NC Lacquer / PU Lacquer', 'col-slab': '20 – 49 ltrs', 'col-cn': '2.00%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'aw-2', cells: { 'col-prod': 'NC Lacquer / PU Lacquer', 'col-slab': '50 – 99 ltrs', 'col-cn': '3.50%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'aw-3', cells: { 'col-prod': 'NC Lacquer / PU Lacquer', 'col-slab': '100 ltrs and above', 'col-cn': '5.00%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'aw-4', cells: { 'col-prod': 'Melamine / Polyester', 'col-slab': '20 – 49 ltrs', 'col-cn': '2.00%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'aw-5', cells: { 'col-prod': 'Melamine / Polyester', 'col-slab': '50 ltrs and above', 'col-cn': '4.00%' }, applicableRegions: [], regionalOverrides: {} },
    ],
  },
  {
    id: 'blk-additional-cn',
    type: 'table',
    applicableRegions: [],
    tableTitle: 'Additional CN 5% — Select SKUs',
    columns: [
      { id: 'col-sku', label: 'Product / SKU', width: '60%' },
      { id: 'col-cn', label: 'Additional CN', width: '40%' },
    ],
    rows: [
      { id: 'ac-1', cells: { 'col-sku': 'One Explore WeatherGuard 15 (Full Truck Load)', 'col-cn': '5.00%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'ac-2', cells: { 'col-sku': 'One Pure Legend Interior Matt 15', 'col-cn': '5.00%' }, applicableRegions: [], regionalOverrides: {} },
      { id: 'ac-3', cells: { 'col-sku': 'Magnifico Interior Emulsion 15', 'col-cn': '5.00%' }, applicableRegions: [], regionalOverrides: {} },
    ],
  },
  {
    id: 'blk-img-supershine',
    type: 'image',
    applicableRegions: [],
    imageUrl: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
    imageCaption: 'Super Shine Display Contest — March 2026',
  },
  {
    id: 'blk-img-powerfit',
    type: 'image',
    applicableRegions: ['reg-tn-north', 'reg-karnataka-east'],
    imageUrl: 'https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=800',
    imageCaption: 'Power Fit Terracotta — Special Offer',
  },
  {
    id: 'blk-img-aerospray',
    type: 'image',
    applicableRegions: ['reg-kerala'],
    imageUrl: 'https://images.pexels.com/photos/4239031/pexels-photo-4239031.jpeg?auto=compress&cs=tinysrgb&w=800',
    imageCaption: 'Acme Paints One Aero Spray Paint — Kerala Exclusive Offer',
  },
  {
    id: 'blk-terms',
    type: 'note',
    applicableRegions: [],
    content: 'General Terms & Conditions:\n1. All schemes are applicable on net dispatches (after returns) for the scheme month.\n2. GSR = Gross Sales Realization (at Basic Rate before GST).\n3. CN = Credit Note issued at end of month post verification.\n4. Volume in litre equivalent as per company conversion chart.\n5. Schemes are non-transferable and cannot be clubbed unless specifically mentioned.\n6. The Company reserves the right to modify/withdraw any scheme without prior notice.\n7. In case of any dispute, the decision of Sales Head shall be final and binding.\n\nSigned: Ashish Jajoo | Sales Head, Acme Paints Paints',
  },
];

const FEB_DELTA: DeltaEntry[] = [
  { id: 'dl-feb-1', regionId: 'reg-kerala', regionName: 'Kerala', blockTitle: 'Luxury Scheme', rowLabel: '30 – 49 ltrs', fieldLabel: 'CN %', oldValue: '1.75%', newValue: '5.75%', timestamp: '2026-02-06T10:32:00Z', user: 'Kamlesh' },
  { id: 'dl-feb-2', regionId: 'reg-karnataka-east', regionName: 'Karnataka East', blockTitle: 'Volume Slabs — Component 2: Alldry', rowLabel: '200 – 499 ltrs', fieldLabel: 'CN %', oldValue: '2.50%', newValue: '4.50%', timestamp: '2026-02-06T11:50:00Z', user: 'Abhinav' },
  { id: 'dl-feb-3', regionId: 'reg-tn-north', regionName: 'Tamil Nadu (N & S)', blockTitle: 'In-Bill Offers', rowLabel: 'Style Color Fresh - Interior Matt', fieldLabel: 'In-bill %', oldValue: '9.00%', newValue: '10.00%', timestamp: '2026-02-07T09:18:00Z', user: 'Darpan' },
];

export const DEFAULT_MONTH_SCHEMES: MonthScheme[] = [
  {
    id: 'ms-jan26',
    label: 'January 2026',
    month: 1,
    year: 2026,
    status: 'pdf_generated',
    finalizedDate: '14 Jan 2026',
    deltaLog: [],
    regionCount: 3,
    depotCount: 0,
  },
  {
    id: 'ms-feb26',
    label: 'February 2026',
    month: 2,
    year: 2026,
    status: 'pdf_generated',
    finalizedDate: '12 Feb 2026',
    deltaLog: FEB_DELTA,
    regionCount: 3,
    depotCount: 0,
  },
  {
    id: 'ms-mar26',
    label: 'March 2026',
    month: 3,
    year: 2026,
    status: 'draft',
    regionCount: 3,
    depotCount: 0,
  },
];

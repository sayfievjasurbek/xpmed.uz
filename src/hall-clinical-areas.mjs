// Reviewed against HALL contents, PDF page 3 (printed page 1), and the
// client's subsequent clinical-area placement rules. Product JSON is unchanged.
const trauma=['trauma'];
const arthroplasty=['trauma','joint-replacement'];
const spineNeuroEnt=['spine','neurosurgery','ent'];
const shared=['trauma','joint-replacement','spine','neurosurgery','ent','general-surgery'];
export const hallAreaAssignments={
 'hall-titan':trauma,
 'hall-batteries-and-accessories':shared,
 'hall-powerpro':trauma,
 'hall-pin-and-wire-drivers':trauma,
 'hall-attachments':trauma,
 'hall-sterilization-trays':trauma,
 'hall-pro-blades':arthroplasty,
 'hall-intrex-blade-system':arthroplasty,
 'hall-m-class-blades':arthroplasty,
 'hall-classic-blades':arthroplasty,
 'hall-large-bone-knee-blades':arthroplasty,
 'hall-stryker-compatible-replacement-blades':arthroplasty,
 'hall-large-bone-oscillating-blades':arthroplasty,
 'hall-large-bone-reciprocating-blades':arthroplasty,
 'hall-microfree-power-system':trauma,
 'hall-micropower-plus':trauma,
 'hall-attachments-and-bur-guards':trauma,
 'hall-micro-sagittal-saw-blades':trauma,
 'hall-micro-oscillating-saw-blades':trauma,
 'hall-micro-reciprocating-saw-blades-and-rasps':trauma,
 'hall-micro-burs':trauma,
 'hall-sternum-saws':['general-surgery'],
 'hall-sternum-saw-blades':['general-surgery'],
 // The catalog limits UltraPower otology to round burs; keep that qualification
 // in the placement report rather than changing the supplied product data.
 'hall-ultrapower-burs':spineNeuroEnt,
 'hall-e9000-system':spineNeuroEnt,
 'hall-e9005-ent-shaver-blades':['ent'],
 'hall-e-burs':spineNeuroEnt,
 'hall-osteon':['ent'],
 'hall-osteon-burs':['ent'],
 'hall-electric-consoles-and-accessories':shared,
};

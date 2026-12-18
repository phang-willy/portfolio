export type ExperienceItem = {
  id: string;
  role: string;
  company: string;
  contractType: string;
  summary: string;
  startYear: string;
  endYear: string;
};

export type ServiceItem = {
  title: string;
  description: string;
};

export type ProjectItem = {
  id: string;
  imageSrc: string;
  imageAlt: string;
  title: string;
  description: string;
  stacks: Array<{ name: string; image: string | null }>;
};

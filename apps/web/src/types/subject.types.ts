
export interface Subject {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  schoolId: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    tasks: number;
  };
}

export interface CreateSubjectInput {
  name: string;
  description?: string | null;
}

export interface UpdateSubjectInput {
  name?: string;
  description?: string | null;
}

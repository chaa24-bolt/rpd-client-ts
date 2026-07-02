import { axiosBase } from "@shared/api";
import type {
  ComplectMeta,
  CreateTemplateDataParams,
  CreateTemplateResponse,
} from "../types";

export async function fetchComplectRpd(
  complectId: string | undefined
): Promise<ComplectMeta> {
  const { data } = await axiosBase.post<ComplectMeta>("find-rpd", {
    complectId,
  });
  return data;
}

export async function createProfileTemplateFrom1c(
  params: CreateTemplateDataParams
): Promise<CreateTemplateResponse> {
  const { data } = await axiosBase.post<CreateTemplateResponse>(
    "create-profile-template-from-1c",
    params
  );
  return data;
}

export interface OldBibliographyBook {
  discipline: string;
  type: string;
  book: string;
  year: number;
  age: number;
  status: string;
}

export interface CheckBibliographyResponse {
  checkedDisciplinesCount: number;
  oldBooksCount: number;
  oldBooks: OldBibliographyBook[];
}

export async function checkBibliography(
  complectId: string
): Promise<CheckBibliographyResponse> {
  const { data } = await axiosBase.post<CheckBibliographyResponse>(
    "check-bibliography",
    {
      complectId,
    }
  );

  return data;
}
// src/hooks/useInitializeLanguage.ts

import { useEffect } from "react";
import Cookies from "js-cookie";
import { useAppDispatch } from "./hooks";
import { useFetchDefaultLanguageMutation } from "../store/api/useFetchDefaultLanguageTextList";
import { updateLanguageTextList } from "../store/Slice/LanguageTextListSlice";

export const useInitializeLanguage = () => {
  const dispatch = useAppDispatch();
  const [fetchDefaultLanguage] = useFetchDefaultLanguageMutation();

  useEffect(() => {
    const status_id = Cookies.get("status_id");

    if (status_id) {
      fetchDefaultLanguage({ status_id }).then((res: any) => {
        if (res?.data) {
          dispatch(updateLanguageTextList(res.data));
        }
      });
    }
  }, [dispatch, fetchDefaultLanguage]);
};

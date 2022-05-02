import { useFetchers } from "@remix-run/react";
import { UPLOADER_FLOW_CONFIG } from '~/client/helpers/constants';

export function useMediaUploaderDetector() {
  let fetchers = useFetchers();

  return fetchers.reduce((acc, fetcher) => {
    return (
      acc ||
      fetcher.submission?.formData.get(UPLOADER_FLOW_CONFIG.field) ===
        UPLOADER_FLOW_CONFIG.value
    );
  }, false);
}

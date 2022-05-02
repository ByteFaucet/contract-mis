import type { UploadHandler } from "@remix-run/node";
import { unstable_parseMultipartFormData } from "@remix-run/node";
import type {
  UploadApiErrorResponse,
  UploadApiOptions,
  UploadApiResponse,
  UploadStream,
} from 'cloudinary';
import cloudinary from 'cloudinary';
import { kebabCase } from 'lodash';
import { CONFIG } from '../config';

type CloudinaryFolders = 'work-schedule' | 'documents' | 'images';

function uploadStreamToCloudinary(
  stream: any,
  options?: UploadApiOptions
): Promise<UploadApiResponse | UploadApiErrorResponse> {
  cloudinary.v2.config({
    cloud_name: 'bytefacut-pvt-ltd',
    api_key: CONFIG.CLOUDINARY.API_KEY,
    api_secret: CONFIG.CLOUDINARY.API_SECRET,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    const uploader = cloudinary.v2.uploader.upload_stream(
      options,
      (error, result) => {
        if (result) {
          resolve(result);
        } else {
          reject(error);
        }
      }
    );

    stream.pipe(uploader);
  });
}

let createUploadHandler: ({
  name,
  id,
  folder,
}: {
  name: string;
  id: string;
  folder: CloudinaryFolders;
}) => UploadHandler = ({ name: officeName, id, folder }) => {
  return async ({ name, stream }) => {
    if (!name.toLowerCase().includes('image')) {
      stream.resume();
      return;
    }
    const uploadedImage = await uploadStreamToCloudinary(stream, {
      folder: `/contract-mis/${folder}/${kebabCase(
        officeName.toLowerCase()
      )}-${id}`,
      unique_filename: true,
    });

    return uploadedImage.secure_url;
  };
};

export let parseMultiPartFormWithFile = async (
  request: Request,
  office: { name: string; id: string },
  folder?: CloudinaryFolders
) => {
  let uploadHandler = createUploadHandler({
    name: office.name,
    id: office.id,
    folder: folder ?? 'images',
  });
  return unstable_parseMultipartFormData(request, uploadHandler);
};

import { RelatedDocumentType } from '@prisma/client';
import { format } from 'date-fns';
import NepaliDate from 'nepali-date-converter';
import { useMemo } from 'react';
import { useTable } from 'react-table';
import { ImageViewer } from '~/client/components/common/ImageViewer';
import { CreateDocument } from './actions/create';
import { ConfirmDeleteDocument } from './actions/delete';

type RelatedDocumentTableProps = {
  documents: TRelatedDocument[];
  apgId?: string;
  contractId: string;
  type: RelatedDocumentType;
};

type TableCell = {
  row: {
    original: TRelatedDocument;
  };
};

export default function RelatedDocumentTable({
  documents,
  apgId,
  contractId,
  type,
}: RelatedDocumentTableProps) {
  const columns = useMemo(() => {
    return [
      {
        Header: 'Added At',
        Cell: ({ row }: TableCell) => {
          let { original } = row;
          return (
            <section className='grid py-2 text-gray-800'>
              <p className='text-sm'>
                {format(new Date(original.createdAt), 'cccc dd, LLLL yyyy')}
              </p>
              <p className='text-lg font-bold font-noto'>
                {new NepaliDate(new Date(original.createdAt)).format(
                  'ddd DD, MMMM YYYY',
                  'np'
                )}
              </p>
            </section>
          );
        },
      },
      {
        Header: 'Name',
        accessor: 'name',
      },
      {
        Header: 'Actions',
        Cell: ({ row }: TableCell) => {
          let { original } = row;
          return (
            <section className='flex items-center'>
              <ImageViewer
                src={original.url}
                alt={original.name}
                viewType='BUTTON_VIEW'
              />
              <section className='ml-2'>
                <ConfirmDeleteDocument
                  size="large"
                  id={original.id}
                  apgId={original.apgId!}
                  contractId={contractId}
                />
              </section>
            </section>
          );
        },
      },
    ];
  }, []);

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    // @ts-ignore
    useTable({ columns, data: documents });

  return (
    <section className='mt-2'>
      <div className='mb-2'>
        <CreateDocument
          size='large'
          apgId={apgId}
          contractId={contractId}
          type={type}
        />
      </div>
      <table
        {...getTableProps()}
        className='w-full border border-gray-200 divide-y divide-gray-200 rounded shadow '
      >
        <thead className='bg-gray-100 '>
          {headerGroups.map((headerGroup) => (
            <tr {...headerGroup.getHeaderGroupProps()}>
              {headerGroup.headers.map((column) => (
                <th
                  {...column.getHeaderProps()}
                  className='px-4 py-4 m-0 font-bold text-left text-gray-800 capitalize'
                >
                  {column.render('Header')}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody {...getTableBodyProps()} className='divide-y divide-gray-800 '>
          {documents.length ? (
            rows.map((row) => {
              prepareRow(row);

              return (
                <tr {...row.getRowProps()}>
                  {row.cells.map((cell) => {
                    return (
                      <td {...cell.getCellProps()} className='w-48 px-3 py-4'>
                        <section className='w-full line-clamp-2'>
                          {cell.render('Cell')}
                        </section>
                      </td>
                    );
                  })}
                </tr>
              );
            })
          ) : (
            <tr className='w-full h-24 text-center'>
              <td colSpan={columns.length}>
                <p>No Documents Found!</p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

export { RelatedDocumentTable };

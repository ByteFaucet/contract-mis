import { format } from 'date-fns';
import NepaliDate from 'nepali-date-converter';
import { useMemo } from 'react';
import { useTable } from 'react-table';
import { toNepaliNumberString } from '~/client/shared/utils/form';
import { CreatePayment } from './actions/create';
import { ConfirmPaymentDelete } from './actions/delete';
import { EditPayment } from './actions/edit';
import clsx from 'clsx';
import { Badge } from '@mantine/core';

type APGAssociatedPaymentsProps = {
  payments: TAssociatedPayments[];
  apgId: string;
  contractId: string;
};

type TableCell = {
  row: {
    original: TAssociatedPayments;
  };
};

export default function PaymentTable({
  payments,
  apgId,
  contractId,
}: APGAssociatedPaymentsProps) {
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
        Header: 'Amount',
        Cell: ({ row }: TableCell) => {
          let { original } = row;
          return (
            <section className='font-noto'>
              <p className='text-md'>
                Rs. {new Intl.NumberFormat('hi').format(original.amount)}
              </p>
              <p className='text-lg font-bold'>
                रु.
                {toNepaliNumberString(
                  new Intl.NumberFormat('hi').format(original.amount)
                )}
              </p>
            </section>
          );
        },
      },
      {
        Header: 'Actions',
        Cell: ({ row }: TableCell) => {
          let { original } = row;
          return (
            <section className='flex'>
              <EditPayment
                payment={original}
                action='/admin/payments'
                id={original.id}
                apgId={original.apgId!}
                contractId={contractId}
              />
              <div className='mr-2'>
                <ConfirmPaymentDelete
                  id={original.id}
                  action='/admin/payments'
                  apgId={original.apgId!}
                  contractId={contractId}
                />
              </div>
            </section>
          );
        },
      },
      {
        Header: "Payment Mode",
        Cell: ({ row }: TableCell) => {
          let { original } = row;
          
          return (
            <div className="grid place-content-center">
              <Badge color={original.isDraft ? "gray" : "green"} variant="filled">
                {original.isDraft ? "draft" : "default"}
              </Badge>
            </div>
          );
        }
      }
    ];
  }, []);

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    useTable({ columns, data: payments });

  return (
    <section className='mt-2'>
      <div className='mb-2'>
        <CreatePayment size='large' apgId={apgId} contractId={contractId} />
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
          {payments.length ? (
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
                <p>No Payments Found!</p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

export { PaymentTable };

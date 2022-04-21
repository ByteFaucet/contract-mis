import { format } from 'date-fns';
import NepaliDate from 'nepali-date-converter';
import { useMemo } from 'react';
import { useTable } from 'react-table';
import { toNepaliNumberString } from '~/client/shared/utils/form';
import { CreatePayment } from './actions/create';
import { ConfirmPaymentDelete } from './actions/delete';
import { EditPayment } from './actions/edit';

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
            <section className='text-gray-800 grid py-2'>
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
            <span className='font-noto flex items-baseline '>
              <p>Rs. {new Intl.NumberFormat('hi').format(original.amount)}</p>
              <p className='ml-2'>|</p>
              <p className='ml-2 font-bold'>
                <span className='text-lg'>रु. </span>
                {toNepaliNumberString(
                  new Intl.NumberFormat('hi').format(original.amount)
                )}
              </p>
            </span>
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
    ];
  }, []);

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    // @ts-ignore
    useTable({ columns, data: payments });

  return (
    <section className='mt-2'>
      <div className='mb-2'>
        <CreatePayment size='large' apgId={apgId} contractId={contractId} />
      </div>
      <table
        {...getTableProps()}
        className='w-full  divide-y divide-gray-200 border rounded border-gray-200 shadow '
      >
        <thead className='bg-gray-100 '>
          {headerGroups.map((headerGroup) => (
            <tr {...headerGroup.getHeaderGroupProps()}>
              {headerGroup.headers.map((column) => (
                <th
                  {...column.getHeaderProps()}
                  className='px-4 py-4 text-left font-bold text-gray-800 capitalize m-0'
                >
                  {column.render('Header')}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody {...getTableBodyProps()} className=' divide-y divide-gray-800'>
          {payments.length ? (
            rows.map((row) => {
              prepareRow(row);

              return (
                <tr {...row.getRowProps()}>
                  {row.cells.map((cell) => {
                    return (
                      <td {...cell.getCellProps()} className='px-3 py-4 w-48'>
                        <section className='line-clamp-2 w-full'>
                          {cell.render('Cell')}
                        </section>
                      </td>
                    );
                  })}
                </tr>
              );
            })
          ) : (
            <tr className='w-full text-center h-24'>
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

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface InvoiceBook {
  title: string;
  quantity: number;
  price: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  orderNumber: string;

  customerName: string;
  phone: string;
  address: string;

  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;

  books: InvoiceBook[];

  subtotal: number;
  gst?: number;
  total: number;

  orderDate: string;
}

export function downloadInvoice(data: InvoiceData) {
  const doc = new jsPDF();

  //-----------------------------------------
  // Header
  //-----------------------------------------

  doc.setFontSize(24);
  doc.setTextColor(0, 100, 0);
  doc.text("THE BOOK BARN", 105, 18, {
    align: "center",
  });

  doc.setDrawColor(0);
  doc.line(15, 24, 195, 24);

  //-----------------------------------------
  // Invoice Details
  //-----------------------------------------

  doc.setFontSize(11);
  doc.setTextColor(0);

  doc.text(
    `Invoice No : ${data.invoiceNumber}`,
    15,
    35
  );

  doc.text(
    `Order No : ${data.orderNumber}`,
    15,
    42
  );

  doc.text(
    `Order Date : ${data.orderDate}`,
    15,
    49
  );

  //-----------------------------------------
  // Customer
  //-----------------------------------------

  doc.setFontSize(14);

  doc.text("Customer Details", 15, 62);

  doc.setFontSize(11);

  doc.text(
    `Name : ${data.customerName}`,
    15,
    71
  );

  doc.text(
    `Phone : ${data.phone}`,
    15,
    78
  );

  doc.text(
    `Address : ${data.address}`,
    15,
    85
  );

  //-----------------------------------------
  // Books Table
  //-----------------------------------------

  autoTable(doc, {
    startY: 95,

    head: [["Book", "Qty", "Price", "Total"]],

    body: data.books.map((book) => [
      book.title,
      book.quantity,
      `₹${book.price}`,
      `₹${book.price * book.quantity}`,
    ]),
  });

  const finalY =
    (doc as any).lastAutoTable.finalY + 10;

  //-----------------------------------------
  // Payment
  //-----------------------------------------

  doc.setFontSize(14);

  doc.text("Payment Details", 15, finalY);

  doc.setFontSize(11);

  doc.text(
    `Payment Method : ${data.paymentMethod}`,
    15,
    finalY + 10
  );

  doc.text(
    `Payment Status : ${data.paymentStatus}`,
    15,
    finalY + 17
  );

  doc.text(
    `Order Status : ${data.orderStatus}`,
    15,
    finalY + 24
  );

  //-----------------------------------------
  // Amount
  //-----------------------------------------

  doc.text(
    `Subtotal : ₹${data.subtotal.toFixed(2)}`,
    135,
    finalY + 10
  );

  doc.text(
    `GST : ₹${(data.gst ?? 0).toFixed(2)}`,
    135,
    finalY + 17
  );

  doc.setFontSize(13);

  doc.text(
    `Grand Total : ₹${data.total.toFixed(2)}`,
    135,
    finalY + 30
  );

  //-----------------------------------------
  // Footer
  //-----------------------------------------

  doc.setDrawColor(0);

  doc.line(
    15,
    finalY + 40,
    195,
    finalY + 40
  );

  doc.setFontSize(12);

  doc.text(
    "Thank you for shopping with The Book Barn!",
    105,
    finalY + 50,
    {
      align: "center",
    }
  );

  doc.setFontSize(10);

  doc.text(
    "For any queries contact: thebookbarn@gmail.com",
    105,
    finalY + 58,
    {
      align: "center",
    }
  );

  //-----------------------------------------

  doc.save(
    `${data.invoiceNumber}.pdf`
  );
}
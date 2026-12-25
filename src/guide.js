// Usage guide shown inside the software. Plain text only; app.js escapes it.
const RULES=`Use my Chrome browser and open [your store address]
If it asks me to sign in, stop and let me do it. Never ask for my password or a code.

Rules:
- Do only the job written below. Do not change anything else.
- Never delete or remove anything, never cancel an order, and never change Settings.
- If a name matches more than one product or client, or a price looks wrong, stop and ask me.
- Before the final button (Create invoice, Add product, Save), show me a summary and wait for my "yes".
- When finished, tell me exactly what was saved.

`;
export const GUIDE=[
 {t:'Make a wholesale invoice (oil)',s:['Open New order. Under Client, press Change to pick a client, or leave Walk-in.','Under Items, keep Wholesale selected and search for the oil.','Type the grams, or tap 10 g, 25 g, 50 g, 100 g, 500 g or 1 kg. The price comes from the per-kg rate.','For a bottle, cap, box, engraving or printing, press its button and type your own price.','On the bill, add any discount, delivery cost and courier. Type any advance under Payment received now.','Press Create invoice, then Download PDF or Print.']},
 {t:'Make a retail invoice (perfume or attar)',s:['Open New order and switch Items to Retail.','Search for the perfume, choose the size you are selling, and type how many bottles.','Finish the bill the same way as wholesale.'],n:'Perfumes are listed under your own names from the retail price list, not the oil names.'},
 {t:'Change prices',s:['Open Price list.','Wholesale oil: type the new rate per kg. All the gram prices change with it.','Retail perfume: type the 50 ml or 100 ml price. Leave a size blank if you do not sell it.','Click outside the box to save.'],n:'New prices apply to new invoices only. Old invoices keep their price.'},
 {t:'Add a new product',s:['Open Catalog and press Add product.','Choose the type: Perfume oil is priced per kg. Attar and other items are priced per piece.','Enter the name and selling price. Add the cost price too if you want profit in Reports.','Press Add product.'],n:'For a new perfume, choose Ready perfume and end the name with the size, for example Moonlit 50 ml. It then appears in Price list, Retail perfume.'},
 {t:'Manage stock',s:['Open Catalog, find the product and press Adjust stock.','Choose Add stock or Remove stock and type the quantity. Oil is counted in kg, so 500 g is 0.5.','To get a low-stock warning, open the product and fill in Reorder alert at.'],n:'Selling reduces stock by itself, but only for products where you have entered a stock quantity.'},
 {t:'Take a payment or check a balance',s:['For one invoice, open it from Orders and press Record payment.','For an older balance, open the client from Clients and press Record payment.','The client page shows every invoice, every payment and the balance due.']},
 {t:'Move an order forward, or fix a mistake',s:['Open the order and press the Mark button to move it on: confirmed, packed, dispatched, delivered.','The items and amounts on an invoice cannot be edited. If something is wrong, press Cancel order and make a new invoice.'],n:'Cancelling puts the stock back and removes the invoice from sales. Money already paid stays on the client account as credit.'},
 {t:'Expenses and reports',s:['Add rent, salaries, courier and other costs in Ledger, Add expense.','Open Reports and choose a period to see sales, payments, top products and clients.','Press Export CSV to open a report in Excel.']},
 {t:'Backup and safety',s:['Once a week, open Settings and press Download backup. Keep the file somewhere safe.','Keep the page open if you see the red No internet bar, so your changes can save.','Sign out on any phone or computer that is not yours.'],n:'Only approved Google accounts can open this software. Ask your developer to add or remove a person.'}
];
export const PROMPTS=[
 {t:'New invoice',p:RULES+`Job: create one invoice.
Client: [client name, or Walk-in]
Sale type: [Wholesale or Retail]
Items: [e.g. Amber Dusk 25 g; Cedar Rain 50 g]
Extras with my price: [e.g. Bottle, 2 pcs, Rs 120 each, or none]
Discount: [0]   Delivery: [0]   Payment received now: [0, Cash]

Steps: open New order, choose the client, choose the sale type, search and add each item, type each quantity, then add the extras and bill details. Show me the items and Total before you press Create invoice. Press it only once. Then give me the invoice number.`},
 {t:'Add a product',p:RULES+`Job: add one product.
Type: [Perfume oil, Attar, Ethanol or other]
Name: [name]
Brand: [brand]
Selling price: [Rs, per kg for oil]
Cost price: [Rs, or leave blank]

Steps: open Catalog and search for the name first. If it already exists, stop and tell me. If not, press Add product and fill in the form.`},
 {t:'Update prices',p:RULES+`Job: update these prices.
List: [e.g. Cedar Rain oil 21,500 per kg; Moonlit perfume 50 ml 1,990; Moonlit perfume 100 ml 3,790]

Steps: open Price list. Prices save as soon as you leave the box, so first show me each old price and new price in a table and wait for my "yes". Oils are under Wholesale oil and perfumes are under Retail perfume.`},
 {t:'Ask about sales or balances',p:RULES+`Job: read only. Do not press any button that saves something.
Question: [e.g. Which clients owe money, and how much did we sell this month?]

Use Clients, Orders and Reports to find the answer.`}
];

// The pages of csx.com.kh to read. Add a line here to read one more page.
const HOME = 'https://csx.com.kh/en';

// menu = the items to click, in order. url = used if the menu click does not work.
const PAGES = [
  { name: 'Home / Market overview', menu: [], url: '' },
  { name: 'Stock prices', menu: ['Market Data', 'Prices'], url: '/market-data/stock/prices' },
  { name: 'Trade summary', menu: ['Market Data', 'Trade Summary'], url: '/market-data/stock/trade-summary' },
  { name: 'Exchange rate', menu: ['Market Data', 'Exchange Rate'], url: '/market-data/stock/exchange-rate' },
  { name: 'Listed company announcements', menu: ['Company Information', 'Listed Companies Announcements'], url: '/company-information/stock/listed-companies-announcements' },
  { name: 'Notices', menu: ['News', 'Notice'], url: '/news/notice' },
  { name: 'Contact information', menu: ['About CSX', 'Contact Information'], url: '/about-csx/contact-csx/contact-information' },
];

module.exports = { HOME, PAGES };

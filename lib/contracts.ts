export const INVOICE_CONTRACT_ADDRESS =
  "0xF3f3FC18C8B5a23a02c643EFa98b76f650CE034e" as `0x${string}`;

export const USDC_CONTRACT_ADDRESS =
  "0x3600000000000000000000000000000000000000" as `0x${string}`;

export const INVOICE_ABI = [
  { name: "createInvoice", type: "function", stateMutability: "nonpayable", inputs: [{ name: "payer", type: "address" }, { name: "amount", type: "uint256" }, { name: "dueDate", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "payInvoice", type: "function", stateMutability: "nonpayable", inputs: [{ name: "invoiceId", type: "uint256" }], outputs: [] },
  { name: "cancelInvoice", type: "function", stateMutability: "nonpayable", inputs: [{ name: "invoiceId", type: "uint256" }], outputs: [] },
  { name: "createPaymentLink", type: "function", stateMutability: "nonpayable", inputs: [{ name: "amount", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "payLink", type: "function", stateMutability: "nonpayable", inputs: [{ name: "linkId", type: "uint256" }], outputs: [] },
  { name: "getInvoice", type: "function", stateMutability: "view", inputs: [{ name: "invoiceId", type: "uint256" }], outputs: [{ name: "", type: "tuple", components: [{ name: "id", type: "uint256" }, { name: "issuer", type: "address" }, { name: "payer", type: "address" }, { name: "amount", type: "uint256" }, { name: "dueDate", type: "uint256" }, { name: "paid", type: "bool" }, { name: "cancelled", type: "bool" }, { name: "createdAt", type: "uint256" }] }] },
  { name: "getPaymentLink", type: "function", stateMutability: "view", inputs: [{ name: "linkId", type: "uint256" }], outputs: [{ name: "", type: "tuple", components: [{ name: "id", type: "uint256" }, { name: "creator", type: "address" }, { name: "amount", type: "uint256" }, { name: "paid", type: "bool" }, { name: "paidBy", type: "address" }, { name: "createdAt", type: "uint256" }, { name: "paidAt", type: "uint256" }] }] },
  { name: "getIssuerInvoices", type: "function", stateMutability: "view", inputs: [{ name: "issuer", type: "address" }], outputs: [{ name: "", type: "uint256[]" }] },
  { name: "getPayerInvoices", type: "function", stateMutability: "view", inputs: [{ name: "payer", type: "address" }], outputs: [{ name: "", type: "uint256[]" }] },
  { name: "getCreatorLinks", type: "function", stateMutability: "view", inputs: [{ name: "creator", type: "address" }], outputs: [{ name: "", type: "uint256[]" }] },
  { name: "invoiceCounter", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { name: "linkCounter", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { name: "InvoiceCreated", type: "event", inputs: [{ name: "invoiceId", type: "uint256", indexed: true }, { name: "issuer", type: "address", indexed: true }, { name: "amount", type: "uint256", indexed: false }, { name: "dueDate", type: "uint256", indexed: false }, { name: "timestamp", type: "uint256", indexed: false }] },
  { name: "InvoicePaid", type: "event", inputs: [{ name: "invoiceId", type: "uint256", indexed: true }, { name: "payer", type: "address", indexed: true }, { name: "issuer", type: "address", indexed: true }, { name: "amount", type: "uint256", indexed: false }, { name: "timestamp", type: "uint256", indexed: false }] },
  { name: "PaymentLinkPaid", type: "event", inputs: [{ name: "linkId", type: "uint256", indexed: true }, { name: "paidBy", type: "address", indexed: true }, { name: "creator", type: "address", indexed: true }, { name: "amount", type: "uint256", indexed: false }, { name: "timestamp", type: "uint256", indexed: false }] },
] as const;

export const USDC_ABI = [
  { name: "approve", type: "function", stateMutability: "nonpayable", inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ name: "", type: "bool" }] },
  { name: "transfer", type: "function", stateMutability: "nonpayable", inputs: [{ name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ name: "", type: "bool" }] },
  { name: "transferFrom", type: "function", stateMutability: "nonpayable", inputs: [{ name: "from", type: "address" }, { name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ name: "", type: "bool" }] },
  { name: "balanceOf", type: "function", stateMutability: "view", inputs: [{ name: "account", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "allowance", type: "function", stateMutability: "view", inputs: [{ name: "owner", type: "address" }, { name: "spender", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
] as const;

export const ESCROW_CONTRACT_ADDRESS = "0x8e54d550C48f13FAC50fdB2eBEB11f72279340FE" as `0x${string}`;

export const ESCROW_ABI = [
  {
    name: "createEscrow",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "invoiceId", type: "uint256" },
      { name: "amount", type: "uint256" },
      { name: "deadline", type: "uint256" }
    ],
    outputs: [{ name: "", type: "uint256" }]
  },
  {
    name: "deposit",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "escrowId", type: "uint256" }],
    outputs: []
  },
  {
    name: "release",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "escrowId", type: "uint256" }],
    outputs: []
  },
  {
    name: "refund",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "escrowId", type: "uint256" }],
    outputs: []
  },
  {
    name: "claimRefundAfterDeadline",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "escrowId", type: "uint256" }],
    outputs: []
  },
  {
    name: "getEscrow",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "escrowId", type: "uint256" }],
    outputs: [{ name: "", type: "tuple", components: [
      { name: "id", type: "uint256" },
      { name: "invoiceId", type: "uint256" },
      { name: "payer", type: "address" },
      { name: "payee", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "deadline", type: "uint256" },
      { name: "status", type: "uint8" },
      { name: "createdAt", type: "uint256" },
      { name: "settledAt", type: "uint256" }
    ]}]
  },
  {
    name: "EscrowCreated",
    type: "event",
    inputs: [
      { name: "escrowId", type: "uint256", indexed: true },
      { name: "invoiceId", type: "uint256", indexed: true },
      { name: "payer", type: "address", indexed: true },
      { name: "payee", type: "address", indexed: false },
      { name: "amount", type: "uint256", indexed: false },
      { name: "deadline", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false }
    ]
  },
  {
    name: "EscrowDeposited",
    type: "event",
    inputs: [
      { name: "escrowId", type: "uint256", indexed: true },
      { name: "payer", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false }
    ]
  },
  {
    name: "EscrowReleased",
    type: "event",
    inputs: [
      { name: "escrowId", type: "uint256", indexed: true },
      { name: "payee", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false }
    ]
  },
  {
    name: "EscrowRefunded",
    type: "event",
    inputs: [
      { name: "escrowId", type: "uint256", indexed: true },
      { name: "payer", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false }
    ]
  }
] as const;

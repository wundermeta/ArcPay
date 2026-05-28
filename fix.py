content = open('components/invoices/InvoiceTable.tsx', 'r', encoding='utf-8').read()

# Add useRouter import
content = content.replace(
    'import Link from "next/link";',
    'import Link from "next/link";\nimport { useRouter } from "next/navigation";'
)

# Add router declaration inside function
content = content.replace(
    'export function InvoiceTable({ invoices, onCreateClick, filtered = false }: InvoiceTableProps) {\n  if (invoices.length === 0)',
    'export function InvoiceTable({ invoices, onCreateClick, filtered = false }: InvoiceTableProps) {\n  const router = useRouter();\n  if (invoices.length === 0)'
)

open('components/invoices/InvoiceTable.tsx', 'w', encoding='utf-8').write(content)
print('router' if 'const router' in content else 'MISSING router')
print('import' if 'useRouter' in content else 'MISSING import')
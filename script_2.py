# Let me analyze the structure more thoroughly
# Split by major sections and understand the organization

import re

# Look for key structural elements
print("=== DOCUMENT ANALYSIS ===")
print(f"Total length: {len(content)} characters")
print(f"Total lines: {len(content.splitlines())}")

# Find numbered sections
numbered_sections = re.findall(r'\*\*\d+\.\s+[^*]+\*\*', content)
print(f"\nNumbered sections found: {len(numbered_sections)}")
for section in numbered_sections[:10]:  # Show first 10
    print(f"  - {section}")

# Look for main content structure
lines = content.splitlines()
section_headers = []
for i, line in enumerate(lines):
    if line.startswith('**') and line.endswith('**') and '.' in line:
        section_headers.append((i, line))

print(f"\nMain section headers found: {len(section_headers)}")
for line_num, header in section_headers[:15]:  # Show first 15
    print(f"  Line {line_num}: {header}")
# Let me extract sections and structure this better to understand the full content
sections = content.split("---")
print(f"Number of sections: {len(sections)}")

# Show section headers/beginnings
for i, section in enumerate(sections[:10]):  # First 10 sections
    section_start = section.strip()[:200]
    print(f"\nSection {i+1}:")
    print(section_start)
    print("..." if len(section.strip()) > 200 else "")
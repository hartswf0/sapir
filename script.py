# Let me read the file directly
with open('paste.txt', 'r', encoding='utf-8') as f:
    content = f.read()

print(f"File length: {len(content)} characters")
print("First 1000 characters:")
print(content[:1000])
print("\n... (truncated)")
print("\nLast 1000 characters:")
print(content[-1000:])
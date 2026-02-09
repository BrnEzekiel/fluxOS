
import { generateReactCode } from './code-generator';
import { DynamicComponent } from '@/components/dynamic-renderer';

// Mock components
const mockComponents: DynamicComponent[] = [
  {
    type: 'Card',
    id: 'test-card',
    title: 'Test Card',
    content: 'This is a test content.',
    description: 'Test description'
  }
];

// Simple test suite
const runTests = () => {
  console.log('Running tests for code-generator...');

  const generatedCode = generateReactCode(mockComponents);
  
  if (generatedCode.includes('<CardTitle>Test Card</CardTitle>')) {
    console.log('PASS: Generated code contains card title.');
  } else {
    console.error('FAIL: Generated code missing card title.');
  }

  if (generatedCode.includes('This is a test content.')) {
    console.log('PASS: Generated code contains card content.');
  } else {
    console.error('FAIL: Generated code missing card content.');
  }

  const emptyCode = generateReactCode([]);
  if (emptyCode.includes('// No components to render yet.')) {
    console.log('PASS: Handles empty components list.');
  } else {
    console.error('FAIL: Does not handle empty components list correctly.');
  }

  console.log('Tests completed.');
};

// Run tests if this file is executed directly (not typically how files work in Next.js but good for manual verify or integration)
if (require.main === module) {
  runTests();
}

export { runTests };

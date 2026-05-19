import { Box, Heading } from '@chakra-ui/react';
import { useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

export function TemplateEditorPage(): JSX.Element {
  const [html, setHtml] = useState('<p>Start writing your template…</p>');

  return (
    <>
      <Heading size="lg" mb={6} color="white">
        Templates
      </Heading>
      <Box bg="gray.800" borderRadius="lg" borderWidth="1px" borderColor="gray.700" p={4}>
        <Box color="black" bg="white" borderRadius="md" overflow="hidden">
          <ReactQuill theme="snow" value={html} onChange={setHtml} />
        </Box>
      </Box>
    </>
  );
}

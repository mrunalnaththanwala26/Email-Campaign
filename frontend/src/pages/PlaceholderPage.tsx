import { Heading, Text } from '@chakra-ui/react';

export function PlaceholderPage({ title }: { title: string }): JSX.Element {
  return (
    <>
      <Heading size="lg" mb={4} color="white">
        {title}
      </Heading>
      <Text color="gray.400">This module is scaffolded — extend with CRUD and editors per your roadmap.</Text>
    </>
  );
}

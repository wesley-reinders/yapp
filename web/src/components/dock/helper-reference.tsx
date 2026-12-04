import { Code, Modal, Stack, Text, Title } from '@mantine/core';

const helpers = [
  {
    example: 'dump_json($value)',
    description: 'Prints a JSON-serializable value as formatted JSON.',
  },
  {
    example: 'dump_json_rows($rows)',
    description: 'Prints the total count and contents of an array.',
  },
  {
    example: 'dump_preview($rows, 5)',
    description: 'Prints the first five rows of an array or Laravel collection, along with the total and displayed counts. The default is ten rows.',
  },
  {
    example: 'dump_sql($query)',
    description: 'Prints the compiled SQL and bindings for an Eloquent or Laravel query builder without executing the query.',
  },
];

interface HelperReferenceProps {
  opened: boolean;
  onClose: () => void;
}

export function HelperReference({ opened, onClose }: HelperReferenceProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Snippet help"
      closeButtonProps={{ 'aria-label': 'Close snippet help' }}
    >
      <Title order={3} size="sm" mb="xs">Code blocks</Title>
      <Text size="sm">
        Start a block with <Code>//?</Code> on its own line in the first column. Click <strong>Run block</strong> above it,
        or place the cursor inside the block and use the Run button or shortcut. Each block runs with the snippet’s <Code>use</Code> imports.
      </Text>

      <Title order={3} size="sm" mt="lg" mb="xs">Helper functions</Title>
      <Text size="sm" c="dimmed">Call these functions in any snippet to inspect values in Output.</Text>

      <Stack component="dl" gap="lg" mb={0}>
        {helpers.map(({ example, description }) => (
          <div key={example}>
            <dt><Code>{example}</Code></dt>
            <Text component="dd" size="sm" m={0} mt="xs">{description}</Text>
          </div>
        ))}
      </Stack>
    </Modal>
  );
}

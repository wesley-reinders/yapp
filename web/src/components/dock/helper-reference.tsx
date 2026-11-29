import { Code, Modal, Stack, Text } from '@mantine/core';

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
      title="Snippet helpers"
      closeButtonProps={{ 'aria-label': 'Close snippet helpers' }}
    >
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

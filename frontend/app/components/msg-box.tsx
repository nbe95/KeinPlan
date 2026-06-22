import { PropsWithChildren } from "react";
import { Alert, Stack } from "react-bootstrap";
import { FaCircleExclamation, FaCircleInfo, FaTriangleExclamation } from "react-icons/fa6";
import { match } from "ts-pattern";

type MsgBoxType = "error" | "warning" | "info";

type MsgBoxProps = {
  type: MsgBoxType;
  trace?: string;
};

const MsgBox = (props: PropsWithChildren<MsgBoxProps>) => {
  const bsVariant: string = match(props.type)
    .with("error", () => "danger")
    .with("warning", () => "warning")
    .with("info", () => "info")
    .exhaustive();

  const icon = match(props.type)
    .with("error", () => <FaTriangleExclamation size="2.5em" />)
    .with("warning", () => <FaCircleExclamation size="2.5em" />)
    .with("info", () => <FaCircleInfo size="2.5em" />)
    .exhaustive();

  return (
    <Alert variant={bsVariant} className="my-2">
      <Stack direction="horizontal" gap={3}>
        {icon}
        <div>
          {props.children}
          {props.trace && (
            <>
              <br />
              <code>{props.trace}</code>
            </>
          )}
        </div>
      </Stack>
    </Alert>
  );
};

export default MsgBox;

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row } from "react-bootstrap";
import { FaEnvelopeOpenText, FaFilePdf } from "react-icons/fa6";
import Obfuscate from "react-obfuscate";
import { EditableCalEvent } from "../../../types/event";
import { UserData } from "../../../types/user-data";
import {
  ADMIN_MAIL,
  API_ENDPOINT_TIME_SHEET,
  TIME_SHEET_MAIL,
  TIME_SHEET_QUERY_KEY,
} from "../../../utils/constants";
import {
  dictConvertDatesToIsoString,
  getIsoWeek,
  getIsoWeekAndYear,
  getIsoYear,
} from "../../../utils/dates";
import DownloadButton from "../../download-button";
import { IconButtonPrev } from "../../icon-button";
import { CondMailLink } from "../../link";
import LoadingSpinner from "../../loading";
import MsgBox from "../../msg-box";

type ResultViewProps = {
  userData: UserData;
  targetDate: Date;
  eventList: EditableCalEvent[];
  prevStep: () => void;
};

const ResultView = (props: ResultViewProps) => {
  const getEndpointUrl = (format: string): string => {
    const type: string = "weekly";
    return new URL(`${API_ENDPOINT_TIME_SHEET}/${type}/${format}`, window.location.href).toString();
  };

  const getTimeSheetName = useCallback(
    (format: string): string => {
      const targetDate: Date = props.targetDate;
      const basename: string = "Arbeitszeit";
      const timestamp: string = `${getIsoYear(targetDate)}-${getIsoWeek(targetDate).toString().padStart(2, "0")}`;
      return `${basename}_${timestamp}.${format.toLowerCase()}`;
    },
    [props.targetDate],
  );

  const activeEvents = useMemo(() => props.eventList.filter((e) => !e.deleted), [props.eventList]);

  const {
    data: pdfBlob,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [TIME_SHEET_QUERY_KEY, props.targetDate, props.userData, activeEvents],
    queryFn: async () => {
      const response = await axios.post(
        getEndpointUrl("pdf"),
        {
          employer: props.userData.employer,
          employee: `${props.userData.lastName}, ${props.userData.firstName}`,
          year: getIsoYear(props.targetDate),
          week: getIsoWeek(props.targetDate),
          dates: activeEvents.map((date) => dictConvertDatesToIsoString(date)), // Payload manuell zusammenbauen, dann kann auch diese Fkt weg
        },
        {
          headers: {
            "Content-type": "application/json",
          },
          responseType: "blob",
        },
      );
      return response.data as Blob;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes until stale
    refetchOnWindowFocus: false,
  });

  // Object URLs must be revoked once they're no longer needed, so this is kept out of
  // queryFn/select and managed in its own effect instead.
  const [blobUrl, setBlobUrl] = useState<string>();
  useEffect(() => {
    if (!pdfBlob) {
      return;
    }
    const url = URL.createObjectURL(pdfBlob);
    // Mirrors the blob into an external Object URL; must run as an effect so the URL can be
    // revoked on cleanup, so this is not the set-state-in-effect anti-pattern.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pdfBlob]);

  const mailHeaders: Record<string, string> = useMemo(() => {
    const firstLastName: string = `${props.userData.firstName} ${props.userData.lastName}`;
    const lastFirstName: string = `${props.userData.lastName}, ${props.userData.firstName}`;
    const week: string = getIsoWeekAndYear(props.targetDate);
    return {
      subject: `Arbeitszeit ${lastFirstName} - KW ${week}`,
      body: `Guten Tag,\n\nanbei übersende ich die wöchentliche Auflistung meiner Arbeitszeit für die Kalenderwoche ${week}.\n\nViele Grüße\n${firstLastName}`,
    };
  }, [props.userData, props.targetDate]);

  return (
    <>
      {isError ? (
        <Row>
          <Col className="mb-4">
            <MsgBox type="error" trace={error.message}>
              Oh no, da hat etwas nicht geklappt! Deine Stundenliste konnte nicht erstellt werden.
              😭
              <br />
              Probier&apos;s später nochmal. Falls das Problem weiterhin besteht, melde dich bitte
              beim <CondMailLink email={ADMIN_MAIL}>Admin</CondMailLink>.
            </MsgBox>
          </Col>
        </Row>
      ) : (
        <>
          <p className="lead">Das war&apos;s schon! 🎉</p>
          <Row className="align-items-center mb-5">
            <Col sm={12} md={6}>
              <div className="text-center m-4 p-4 bg-light rounded">
                {isLoading || !pdfBlob || !blobUrl ? (
                  <div className="my-4">
                    <LoadingSpinner message="Working hard…" />
                  </div>
                ) : (
                  <>
                    <h5>Hier ist deine Stundenliste:</h5>
                    <DownloadButton
                      id="download-pdf"
                      fileName={getTimeSheetName("pdf")}
                      url={blobUrl}
                      text={`KW ${getIsoWeekAndYear(props.targetDate)}`}
                      size={pdfBlob.size}
                      faIcon={FaFilePdf}
                      isPrimary={true}
                    />
                  </>
                )}
              </div>
            </Col>
            <Col sm={12} md={6}>
              <h2>Wie geht&apos;s jetzt weiter?</h2>
              <p>
                Lade deine Stundenliste runter. Sende anschlie&shy;ßend eine E-Mail an das
                zustän&shy;dige Pfarr&shy;büro und hänge sie als Anhang an. Nutze dazu gerne die
                folgende Vorlage.
              </p>
              <p>Überprüfe vorher nochmal alles auf Richtigkeit.</p>
              {TIME_SHEET_MAIL && (
                <Obfuscate
                  email={TIME_SHEET_MAIL}
                  headers={mailHeaders}
                  obfuscateChildren={false}
                  // Obfuscate allows passing arbitrary props, but does not define them in its
                  // interface, which causes a type error on compiling
                  // @ts-expect-error
                  id="open-mail-template"
                  className="btn btn-primary"
                >
                  <FaEnvelopeOpenText className="me-2" />
                  Mail-Vorlage öffnen
                </Obfuscate>
              )}
            </Col>
          </Row>
        </>
      )}
      <Row>
        <Col className="d-flex justify-content-start order-1">
          <IconButtonPrev id="btn-prev" onClick={props.prevStep} />
        </Col>
      </Row>
    </>
  );
};

export default ResultView;

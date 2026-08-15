import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Toaster } from "@/components/ui/sonner"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import useFetch from "@/hooks/useFetch"
import { CheckCircle2, Download, Mail, MoveDown, MoveRight, Star } from "lucide-react"
import { useContext, useState } from "react"
import { useParams } from "react-router-dom"
import { toast } from "sonner"
import { format, formatDistance } from "date-fns"
import axios from "axios"
import { AuthContext } from "@/context/AuthContext"

const apiUri = import.meta.env.VITE_REACT_API_URI

const RideDetail = () => {
  const { rideId } = useParams()
  const { user } = useContext(AuthContext)
  const { loading, data, error } = useFetch(`rides/${rideId}`)
  const [booking, setBooking] = useState(null)
  const [bookingOpen, setBookingOpen] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)

  const handleBook = async () => {
    if (!user) {
      toast.error("Please log in before booking a ride.")
      return
    }
    setBookingLoading(true)
    try {
      const res = await axios.post(`${apiUri}/rides/${rideId}/book`, {}, { withCredentials: true })
      setBooking(res.data)
      setBookingOpen(true)
      toast.success("Booking confirmed!")
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.response?.data?.message || "Could not confirm the booking.")
    } finally {
      setBookingLoading(false)
    }
  }

  const downloadPdf = async () => {
    try {
      const res = await axios.get(`${apiUri}/bookings/${booking.booking.bookingId}/pdf`, { withCredentials: true, responseType: "blob" })
      const url = URL.createObjectURL(res.data)
      const link = document.createElement("a")
      link.href = url
      link.download = `${booking.booking.bookingId}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch {
      toast.error("Unable to download the confirmation PDF.")
    }
  }

  if (loading) return <Skeleton className="w-full" />
  if (error) return <h3 className="text-xl p-10 text-center h-svh">Error: {error.message || "ride not found"}</h3>

  return (
    <main className="pb-12 md:py-14 px-6 2xl:px-20 2xl:container 2xl:mx-auto">
      <div className="flex flex-col gap-8 md:flex-row justify-center w-full">
        <div className="flex flex-col justify-start items-start gap-2 w-full">
          <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center w-full py-8 pb-4">
            <div className="flex flex-col space-y-2">
              <h1 className="text-3xl font-semibold leading-7 lg:leading-9">{data?.origin.place}</h1>
              <p className="text-base font-medium leading-6 text-muted-foreground">{data && format(new Date(data.startTime), "PPp")}</p>
            </div>
            <MoveRight size={32} className="hidden sm:block" />
            <MoveDown size={32} className="block sm:hidden" />
            <div className="flex flex-col space-y-2">
              <h1 className="text-3xl font-semibold leading-7 lg:leading-9">{data?.destination.place}</h1>
              <p className="text-base font-medium leading-6 text-muted-foreground">{data && format(new Date(data.endTime), "PPp")}</p>
            </div>
          </div>

          <div className="w-full py-3 border-t"><p className="text-base">{data?.vehicleDetails?.model || "Vehicle details not provided"}</p></div>
          <div className="w-full py-3 border-t"><p>Duration: {data && formatDistance(new Date(data.startTime), new Date(data.endTime))}</p></div>
          <div className="w-full py-3 border-t"><p className="text-base">Seats: {data?.availableSeats}</p></div>
          <div className="w-full py-3 border-t"><p className="text-base">Total Price for 1 Passenger: ₹{data?.price || 0}</p></div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button disabled={bookingLoading || data?.availableSeats < 1}>{bookingLoading ? "Confirming..." : data?.availableSeats < 1 ? "Ride Full" : "Book Ride"}</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm your booking</AlertDialogTitle>
                <AlertDialogDescription>Are you sure you want to confirm this ride? Your seat will be reserved and a PDF confirmation can be downloaded.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleBook}>Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <div className="w-full sm:w-96 flex p-0 py-6 md:p-6 xl:p-8 flex-col">
          <h3 className="text-xl font-semibold leading-5">Rider Details</h3>
          <div className="flex flex-col justify-start items-stretch h-full w-full">
            <div className="flex flex-col justify-start items-start flex-shrink-0">
              <div className="flex w-full space-x-4 py-8 border-b">
                <Avatar>
                  <AvatarImage src={data?.creator?.profilePicture} />
                  <AvatarFallback className="select-none text-primary text-xl font-bold">{data?.creator?.name?.[0]}</AvatarFallback>
                </Avatar>
                <div className="flex justify-center items-start flex-col space-y-2">
                  <p className="text-base font-semibold leading-4 text-left">{data?.creator?.name}</p>
                  <div className="flex items-center text-sm gap-1 text-muted-foreground"><Star fill="yellow" size={20} className="text-transparent" /> {data?.creator?.stars || 0} ratings</div>
                </div>
              </div>
              <div className="flex justify-center items-start flex-col space-y-4 mt-8">
                <p className="text-base font-semibold leading-4 text-center md:text-left">About {data?.creator?.name}</p>
                <p className="text-sm text-muted-foreground">{data?.creator?.age ? `${data.creator.age} y/o` : "Age not provided"}</p>
                <p className="text-sm text-muted-foreground">{data?.creator?.ridesCreated?.length || 0} Rides published</p>
                <p className="text-sm text-muted-foreground">Member since {data?.creator?.createdAt ? new Date(data.creator.createdAt).getFullYear() : "—"}</p>
              </div>
              <div className="flex justify-center items-start flex-col space-y-4 mt-8">
                <p className="text-base font-semibold leading-4 text-center md:text-left">Preferences</p>
                <p className="text-sm text-muted-foreground">{data?.creator?.profile?.preferences?.smoking || "No preference"}</p>
                <p className="text-sm text-muted-foreground">{data?.creator?.profile?.preferences?.music || "No preference"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="mx-auto"><CheckCircle2 className="h-12 w-12 text-green-600" /></div>
            <DialogTitle className="text-center">Booking Confirmed</DialogTitle>
            <DialogDescription className="text-center">Your seat has been reserved successfully.</DialogDescription>
          </DialogHeader>
          {booking && (
            <div className="space-y-3 border rounded-lg p-4 text-sm">
              <p><strong>Booking ID:</strong> {booking.booking.bookingId}</p>
              <p><strong>Route:</strong> {booking.booking.ride.origin.place} → {booking.booking.ride.destination.place}</p>
              <p><strong>Amount:</strong> ₹{booking.booking.amount}</p>
              <p className="flex items-center gap-2 text-green-600"><Mail size={16} />{booking.emailSent ? "PDF confirmation sent to your email." : "Booking saved. Email is not configured yet."}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={downloadPdf}><Download className="mr-2 h-4 w-4" />Download PDF</Button>
            <Button onClick={() => setBookingOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toaster />
    </main>
  )
}

export default RideDetail
